import { useCallback, useEffect, useState } from "react";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export interface UserPreferences {
  city: string;
  language: string;
  interests: string[];
  notifyEmail: boolean;
  notifySms: boolean;
  notifyPush: boolean;
}

export interface RecentSearch {
  query: string;
  topServiceId: string | null;
  at: number;
}

export interface ActivityItem {
  id: string;
  kind: "search" | "grievance" | "view" | "application";
  label: string;
  detail: string;
  at: number;
}

export type GrievanceStatus = "submitted" | "assigned" | "in-progress" | "resolved";

export interface Grievance {
  id: string;
  category: string;
  description: string;
  location: string;
  contact: string;
  department: string;
  serviceName: string;
  status: GrievanceStatus;
  createdAt: number;
  updatedAt: number;
}

/* ------------------------------------------------------------------ */
/* Keys & defaults                                                     */
/* ------------------------------------------------------------------ */

const PREFIX = "cityassist:";

export const KEYS = {
  prefs: `${PREFIX}prefs`,
  saved: `${PREFIX}saved`,
  searches: `${PREFIX}searches`,
  activity: `${PREFIX}activity`,
  grievances: `${PREFIX}grievances`,
  onboarded: `${PREFIX}onboarded`,
} as const;

export const DEFAULT_PREFS: UserPreferences = {
  city: "",
  language: "English",
  interests: [],
  notifyEmail: true,
  notifySms: false,
  notifyPush: true,
};

const MAX_LIST = 30;

/* ------------------------------------------------------------------ */
/* Low-level helpers (SSR/private-mode safe)                           */
/* ------------------------------------------------------------------ */

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("cityassist:storage", { detail: key }));
  } catch {
    // storage unavailable (private mode / quota) — fail silently
  }
}

/* ------------------------------------------------------------------ */
/* React hook: reactive localStorage state                             */
/* ------------------------------------------------------------------ */

export function useLocalStorage<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => readStorage(key, fallback));

  useEffect(() => {
    const sync = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail === key) setValue(readStorage(key, fallback));
    };
    window.addEventListener("cityassist:storage", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("cityassist:storage", sync);
      window.removeEventListener("storage", sync);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved =
          typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        writeStorage(key, resolved);
        return resolved;
      });
    },
    [key],
  );

  return [value, update] as const;
}

/* ------------------------------------------------------------------ */
/* Domain operations                                                   */
/* ------------------------------------------------------------------ */

export function addSearch(query: string, topServiceId: string | null) {
  const searches = readStorage<RecentSearch[]>(KEYS.searches, []);
  const next = [
    { query, topServiceId, at: Date.now() },
    ...searches.filter((s) => s.query !== query),
  ].slice(0, MAX_LIST);
  writeStorage(KEYS.searches, next);

  const activity = readStorage<ActivityItem[]>(KEYS.activity, []);
  writeStorage(KEYS.activity, [
    {
      id: `act-${Date.now()}`,
      kind: "search",
      label: `AI search: "${query}"`,
      detail: topServiceId ? "Recommendations generated" : "No match found",
      at: Date.now(),
    },
    ...activity,
  ].slice(0, MAX_LIST));
}

export function addViewedService(serviceName: string, serviceId: string) {
  const activity = readStorage<ActivityItem[]>(KEYS.activity, []);
  writeStorage(KEYS.activity, [
    {
      id: `act-${Date.now()}`,
      kind: "view",
      label: `Viewed ${serviceName}`,
      detail: "Service details",
      at: Date.now(),
    },
    ...activity,
  ].slice(0, MAX_LIST));
}

export function toggleSavedService(serviceId: string, serviceName: string): boolean {
  const saved = readStorage<string[]>(KEYS.saved, []);
  const isSaved = saved.includes(serviceId);
  const next = isSaved
    ? saved.filter((id) => id !== serviceId)
    : [serviceId, ...saved];
  writeStorage(KEYS.saved, next);

  const activity = readStorage<ActivityItem[]>(KEYS.activity, []);
  writeStorage(KEYS.activity, [
    {
      id: `act-${Date.now()}`,
      kind: "view",
      label: `${isSaved ? "Removed" : "Saved"} ${serviceName}`,
      detail: isSaved ? "Removed from saved services" : "Added to saved services",
      at: Date.now(),
    },
    ...activity,
  ].slice(0, MAX_LIST));

  return !isSaved;
}

export function isServiceSaved(serviceId: string): boolean {
  return readStorage<string[]>(KEYS.saved, []).includes(serviceId);
}

const DEPT_BY_CATEGORY: Record<string, string> = {
  "Roads & Infrastructure": "Public Works Department",
  "Waste Management": "Sanitation Department",
  "Utilities": "Water Supply & Sewerage Board",
  "Public Safety": "City Police Department",
  "Health Services": "Public Health Department",
};

export function generateGrievanceId(): string {
  const year = new Date().getFullYear();
  const num = Math.floor(10000 + Math.random() * 90000);
  return `GRV-${year}-${num}`;
}

export function submitGrievance(input: {
  category: string;
  description: string;
  location: string;
  contact: string;
  serviceName?: string;
}): Grievance {
  const grievance: Grievance = {
    id: generateGrievanceId(),
    category: input.category,
    description: input.description,
    location: input.location,
    contact: input.contact,
    department:
      DEPT_BY_CATEGORY[input.category] ?? "Municipal Corporation — Grievance Cell",
    serviceName: input.serviceName ?? "",
    status: "submitted",
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  const existing = readStorage<Grievance[]>(KEYS.grievances, []);
  writeStorage(KEYS.grievances, [grievance, ...existing]);

  const activity = readStorage<ActivityItem[]>(KEYS.activity, []);
  writeStorage(KEYS.activity, [
    {
      id: `act-${Date.now()}`,
      kind: "grievance",
      label: `Grievance ${grievance.id}`,
      detail: `${grievance.category} — ${grievance.department}`,
      at: Date.now(),
    },
    ...activity,
  ].slice(0, MAX_LIST));

  return grievance;
}

export function getGrievance(id: string): Grievance | undefined {
  return readStorage<Grievance[]>(KEYS.grievances, []).find(
    (g) => g.id.toLowerCase() === id.trim().toLowerCase(),
  );
}
