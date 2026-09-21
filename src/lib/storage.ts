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
  kind: "search" | "grievance" | "view" | "application" | "booking" | "payment" | "review" | "post";
  label: string;
  detail: string;
  at: number;
}

export type GrievanceStatus = "submitted" | "assigned" | "in-progress" | "resolved";

export interface Grievance {
  id: string;
  category: string;
  description: string; // description
  location: string; // location
  contact: string; // contact
  department: string; // department
  serviceName: string; // serviceName
  status: GrievanceStatus; // status
  createdAt: number; // createdAt
  updatedAt: number; // updatedAt
}

export type BookingStatus = "confirmed" | "completed" | "cancelled";

export interface Booking {
  id: string;
  serviceId: string;
  serviceName: string;
  department: string;
  location: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  notes: string;
  contact: string;
  status: BookingStatus;
  createdAt: number;
}

export interface PaymentRecord {
  id: string;
  serviceId: string;
  serviceName: string;
  category: string;
  description: string;
  amount: number; // rupees
  method: "upi" | "card" | "netbanking";
  reference: string;
  status: "paid";
  createdAt: number;
}

export interface Review {
  id: string;
  serviceId: string;
  author: string;
  rating: number; // 1-5
  text: string;
  createdAt: number;
}

export type CommunityPostKind = "story" | "question" | "tip";

export interface CommunityPost {
  id: string;
  kind: CommunityPostKind;
  title: string;
  text: string;
  author: string;
  serviceId?: string;
  createdAt: number;}

/* ------------------------------------------------------------------ */
/* Keys & defaults                                                     */
/* ------------------------------------------------------------------ */

const PREFIX = "cityserv:";

export const KEYS = {
  prefs: `${PREFIX}prefs`,
  saved: `${PREFIX}saved`,
  searches: `${PREFIX}searches`,
  activity: `${PREFIX}activity`,
  grievances: `${PREFIX}grievances`,
  bookings: `${PREFIX}bookings`,
  payments: `${PREFIX}payments`,
  reviews: `${PREFIX}reviews`,
  posts: `${PREFIX}posts`,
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
    window.dispatchEvent(new CustomEvent("cityserv:storage", { detail: key }));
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
    window.addEventListener("cityserv:storage", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("cityserv:storage", sync);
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

/* ------------------------------------------------------------------ */
/* Bookings                                                            */
/* ------------------------------------------------------------------ */

export function generateBookingRef(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `CITY-${num}`;
}

export function createBooking(input: {
  serviceId: string;
  serviceName: string;
  department: string;
  location: string;
  date: string;
  time: string;
  notes: string;
  contact: string;
}): Booking {
  const booking: Booking = {
    id: generateBookingRef(),
    status: "confirmed",
    createdAt: Date.now(),
    ...input,
  };
  const existing = readStorage<Booking[]>(KEYS.bookings, []);
  writeStorage(KEYS.bookings, [booking, ...existing]);

  const activity = readStorage<ActivityItem[]>(KEYS.activity, []);
  writeStorage(KEYS.activity, [
    {
      id: `act-${Date.now()}`,
      kind: "booking",
      label: `Booked ${booking.serviceName}`,
      detail: `${booking.date} at ${booking.time} — ${booking.location}`,
      at: Date.now(),
    },
    ...activity,
  ].slice(0, MAX_LIST));

  return booking;
}

export function updateBookingStatus(id: string, status: BookingStatus): void {
  const bookings = readStorage<Booking[]>(KEYS.bookings, []).map((b) =>
    b.id === id ? { ...b, status } : b,
  );
  writeStorage(KEYS.bookings, bookings);
}

/* ------------------------------------------------------------------ */
/* Payments                                                            */
/* ------------------------------------------------------------------ */

export function generatePaymentRef(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let ref = "PAY-";
  for (let i = 0; i < 8; i++) {
    ref += chars[Math.floor(Math.random() * chars.length)];
  }
  return ref;
}

export function createPayment(input: {
  serviceId: string;
  serviceName: string;
  category: string;
  description: string;
  amount: number;
  method: PaymentRecord["method"];
}): PaymentRecord {
  const record: PaymentRecord = {
    id: generatePaymentRef(),
    reference: generatePaymentRef().replace("PAY-", "TXN"),
    status: "paid",
    createdAt: Date.now(),
    ...input,
  };
  const existing = readStorage<PaymentRecord[]>(KEYS.payments, []);
  writeStorage(KEYS.payments, [record, ...existing]);

  const activity = readStorage<ActivityItem[]>(KEYS.activity, []);
  writeStorage(KEYS.activity, [
    {
      id: `act-${Date.now()}`,
      kind: "payment",
      label: `Paid ₹${record.amount.toLocaleString("en-IN")} — ${record.serviceName}`,
      detail: `Ref ${record.id} · ${record.method.toUpperCase()}`,
      at: Date.now(),
    },
    ...activity,
  ].slice(0, MAX_LIST));

  return record;
}

/* ------------------------------------------------------------------ */
/* Reviews & community posts                                           */
/* ------------------------------------------------------------------ */

export function addReview(input: {
  serviceId: string;
  author: string;
  rating: number;
  text: string;
}): Review {
  const review: Review = { id: `rev-${Date.now()}`, createdAt: Date.now(), ...input };
  const existing = readStorage<Review[]>(KEYS.reviews, []);
  writeStorage(KEYS.reviews, [review, ...existing]);

  const activity = readStorage<ActivityItem[]>(KEYS.activity, []);
  writeStorage(KEYS.activity, [
    {
      id: `act-${Date.now()}`,
      kind: "review",
      label: `Reviewed ${input.serviceId ? "a service" : "a service"}`,
      detail: `${input.rating}/5 — "${input.text.slice(0, 60)}${input.text.length > 60 ? "…" : ""}"`,
      at: Date.now(),
    },
    ...activity,
  ].slice(0, MAX_LIST));

  return review;
}

export function addPost(input: {
  kind: CommunityPostKind;
  title: string;
  text: string;
  author: string;
  serviceId?: string;
}): CommunityPost {
  const post: CommunityPost = { id: `post-${Date.now()}`, createdAt: Date.now(), ...input };
  const existing = readStorage<CommunityPost[]>(KEYS.posts, []);
  writeStorage(KEYS.posts, [post, ...existing]);

  const activity = readStorage<ActivityItem[]>(KEYS.activity, []);
  writeStorage(KEYS.activity, [
    {
      id: `act-${Date.now()}`,
      kind: "post",
      label: `Posted "${post.title}"`,
      detail: post.kind === "story" ? "Experience story" : post.kind === "question" ? "Question to the community" : "Helpful tip",
      at: Date.now(),
    },
    ...activity,
  ].slice(0, MAX_LIST));

  return post;
}

export function removePost(id: string): void {
  writeStorage(
    KEYS.posts,
    readStorage<CommunityPost[]>(KEYS.posts, []).filter((p) => p.id !== id),
  );
}

export function removeReview(id: string): void {
  writeStorage(
    KEYS.reviews,
    readStorage<Review[]>(KEYS.reviews, []).filter((r) => r.id !== id),
  );
}
