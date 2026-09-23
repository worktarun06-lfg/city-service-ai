import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GrievanceForm } from "@/components/grievances/GrievanceForm";
import { StatusTimeline, StatusBadge } from "@/components/grievances/StatusTimeline";
import { MetaLabel, Reveal } from "@/components/fx/Reveal";
import { KEYS, useLocalStorage, type Grievance } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import {
  FileSearch,
  SearchX,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const TRACKING_STAGES = [
  { label: "Submitted", description: "Complaint received and logged" },
  { label: "Assigned", description: "Routed to the responsible department" },
  { label: "In Progress", description: "Field team is acting on the issue" },
  { label: "Resolved", description: "Issue closed after verification" },
];

/** Horizontal animated status track: SUBMITTED ━━●━━ ASSIGNED ━━ IN PROGRESS ━━ RESOLVED */
function StatusTrack({ status }: { status: Grievance["status"] }) {
  const ORDER: Record<Grievance["status"], number> = {
    submitted: 0,
    assigned: 1,
    "in-progress": 2,
    resolved: 3,
  };
  const current = ORDER[status];
  const pct = (current / (TRACKING_STAGES.length - 1)) * 100;

  return (
    <div className="relative pt-2">
      {/* Track line */}
      <div className="relative h-0.5 w-full bg-white/10">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#6366f1] to-[#a5b4fc]"
        />
      </div>
      {/* Nodes */}
      <div className="relative flex justify-between">
        {TRACKING_STAGES.map((s, i) => {
          const done = i <= current;
          const active = i === current;
          return (
            <div key={s.label} className="flex flex-col items-center gap-2">
              <span
                className={cn(
                  "relative grid size-3.5 -translate-y-[6px] place-items-center rounded-full border-2 transition-colors",
                  done
                    ? "border-[#a5b4fc] bg-[#6366f1]"
                    : "border-white/25 bg-[#050508]",
                )}
              >
                {active && status !== "resolved" && (
                  <motion.span
                    animate={{ scale: [1, 1.9], opacity: [0.6, 0] }}
                    transition={{ duration: 1.4, repeat: Infinity }}
                    className="absolute inline-block size-full rounded-full bg-[#6366f1]"
                  />
                )}
              </span>
              <span
                className={cn(
                  "font-mono text-[9px] uppercase tracking-[0.16em]",
                  done ? "text-white/85" : "text-white/35",
                  active && "text-[#a5b4fc]",
                )}
              >
                {s.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Grievances() {
  const [grievances, setGrievances] = useLocalStorage<Grievance[]>(
    KEYS.grievances,
    [],
  );
  const [submitted, setSubmitted] = useState<Grievance | null>(null);
  const [trackId, setTrackId] = useState("");
  const [tracked, setTracked] = useState<Grievance | null | "not-found">(null);

  const handleTrack = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!trackId.trim()) {
      toast.error("Enter a complaint ID to track.");
      return;
    }
    const found =
      (useLocalStorageSnapshot<Grievance[]>(KEYS.grievances, []) ?? []).find(
        (g) => g.id.toLowerCase() === trackId.trim().toLowerCase(),
      ) ?? null;
    setTracked(found ?? "not-found");
    if (!found) {
      toast.error("No complaint found with that ID.");
    }
  };

  const handleSuccess = (g: Grievance) => {
    setSubmitted(g);
    // refresh list
    setGrievances((prev) => {
      const exists = prev.some((p) => p.id === g.id);
      return exists ? prev : [g, ...prev];
    });
    toast.success("Complaint submitted successfully", {
      description: `Tracking ID: ${g.id}`,
      duration: 6000,
    });
  };

  return (
    <div className="pb-20 pt-24">
      {/* ============ HERO: SOMETHING'S WRONG? ============ */}
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8">
        <MetaLabel status="online">Grievance Cell · Live</MetaLabel>
        <h1 className="mt-4 text-[clamp(2.8rem,8vw,7rem)] font-bold leading-[0.95] tracking-[-0.03em]">
          SOMETHING'S
          <br />
          <span className="bg-gradient-to-r from-[#818cf8] to-[#c4b5fd] bg-clip-text text-transparent">
            WRONG?
          </span>
        </h1>
        <Reveal delay={0.2}>
          <p className="mt-5 max-w-lg text-lg font-light text-white/55">
            Tell the city. Roads, streetlights, water, waste — report it in
            your own words and follow the fix with live tracking.
          </p>
        </Reveal>
      </div>

      {/* ============ SUCCESS STATE ============ */}
      {submitted && (
        <div className="mx-auto mt-12 w-full max-w-[1440px] px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden border border-[#6366f1]/40 bg-[#6366f1]/[0.06]"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 50% 80% at 20% 50%, rgba(99,102,241,0.12), transparent 70%)",
              }}
            />
            <div className="relative flex flex-col items-center gap-6 px-6 py-12 text-center sm:py-16">
              <MetaLabel status="online">Issue received</MetaLabel>
              <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">
                ISSUE RECEIVED
              </h2>
              <p className="max-w-md text-sm font-light leading-relaxed text-white/55">
                Logged and routed to{" "}
                <span className="font-semibold text-white">{submitted.department}</span>.
                Keep your tracking ID — you'll need it for status updates.
              </p>
              {/* Big tracking ID */}
              <div className="border border-white/12 bg-[#0b0b12]/80 px-8 py-5">
                <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-white/40">
                  Tracking ID
                </p>
                <p className="mt-2 font-mono text-3xl font-bold tracking-[0.08em] text-white sm:text-4xl">
                  {submitted.id}
                </p>
              </div>
              <div className="w-full max-w-xl">
                <StatusTrack status={submitted.status} />
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">
                First response within 72 hours · updates sent to your contact
              </p>
            </div>
          </motion.div>
        </div>
      )}

      {/* ============ FORM + TRACKING ============ */}
      <div className="mx-auto mt-14 w-full max-w-[1440px] px-5 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-5">
          {/* Form */}
          <section className="lg:col-span-3">
            <div className="border border-white/[0.08] bg-[#0b0b12]/70 p-6 sm:p-8">
              <MetaLabel>New report</MetaLabel>
              <h2 className="mt-3 text-2xl font-bold tracking-tight">
                Describe the problem
              </h2>
              <p className="mt-1.5 text-sm font-light text-white/45">
                Fields marked * are required. Your report goes straight to the
                responsible department.
              </p>
              <div className="mt-6">
                <GrievanceForm onSuccess={handleSuccess} />
              </div>
            </div>
          </section>

          {/* Tracking + recent */}
          <aside className="flex flex-col gap-6 lg:col-span-2">
            {/* Tracking */}
            <div className="border border-white/[0.08] bg-[#0b0b12]/70 p-6">
              <MetaLabel>Tracking</MetaLabel>
              <h2 className="mt-3 flex items-center gap-2 text-lg font-bold tracking-tight">
                <FileSearch className="size-4.5 text-[#a5b4fc]" />
                Track a complaint
              </h2>
              <form onSubmit={handleTrack} className="mt-4 flex gap-2">
                <Input
                  value={trackId}
                  onChange={(e) => setTrackId(e.target.value)}
                  placeholder="e.g. GRV-2026-10482"
                  className="h-11 border-white/10 bg-white/[0.03] font-mono text-white placeholder:text-white/25 focus-visible:border-[#6366f1]/50"
                  aria-label="Complaint ID"
                />
                <Button
                  type="submit"
                  className="h-11 shrink-0 rounded-[4px] bg-[#6366f1] px-5 font-mono text-[11px] uppercase tracking-[0.14em] hover:bg-[#6366f1]/90"
                >
                  Track
                </Button>
              </form>

              {tracked === "not-found" && (
                <div className="mt-4 border border-dashed border-red-400/30 bg-red-400/[0.04] p-4 text-center">
                  <SearchX className="mx-auto size-5 text-red-300/70" />
                  <p className="mt-2 text-sm font-medium text-red-300">
                    No complaint found
                  </p>
                  <p className="mt-0.5 text-xs text-white/40">
                    Check the ID — it looks like GRV-2026-10482. Only
                    complaints from this browser are stored.
                  </p>
                </div>
              )}

              {tracked && tracked !== "not-found" && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-5 border border-white/[0.08] bg-white/[0.02] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-sm font-bold text-white">
                      {tracked.id}
                    </p>
                    <StatusBadge status={tracked.status} />
                  </div>
                  <p className="mt-2 text-sm font-light text-white/60">
                    {tracked.category} · {tracked.location}
                  </p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">
                    {tracked.department}
                  </p>
                  <div className="mt-4">
                    <StatusTrack status={tracked.status} />
                  </div>
                  <div className="mt-5 border-t border-white/[0.06] pt-4">
                    <StatusTimeline status={tracked.status} />
                  </div>
                </motion.div>
              )}
            </div>

            {/* My reports */}
            <div className="border border-white/[0.08] bg-[#0b0b12]/70 p-6">
              <MetaLabel>History</MetaLabel>
              <h2 className="mt-3 text-lg font-bold tracking-tight">
                My reports{" "}
                <span className="font-mono text-sm text-white/35">
                  ({grievances.length})
                </span>
              </h2>
              {grievances.length === 0 ? (
                <div className="mt-4 flex flex-col items-center border border-dashed border-white/10 px-4 py-8 text-center">
                  <p className="text-sm font-light text-white/40">
                    No grievances yet. Submitted reports appear here and on
                    your dashboard.
                  </p>
                </div>
              ) : (
                <ul className="mt-4 flex flex-col gap-2.5">
                  {grievances.slice(0, 4).map((g) => (
                    <li key={g.id}>
                      <button
                        onClick={() => {
                          setTrackId(g.id);
                          setTracked(g);
                        }}
                        className="w-full border border-white/[0.07] p-3.5 text-left transition-colors hover:border-[#6366f1]/50 hover:bg-[#6366f1]/[0.04]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-white/85">
                            {g.id}
                          </span>
                          <StatusBadge status={g.status} />
                        </div>
                        <p className="mt-1.5 truncate text-sm font-medium text-white/90">
                          {g.category}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/35">
                          {new Date(g.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}{" "}
                          · {g.department}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Process note */}
            <div className="border border-white/[0.08] bg-white/[0.02] p-5">
              <h3 className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
                What happens after I submit?
              </h3>
              <ol className="mt-3 flex flex-col gap-2.5">
                {TRACKING_STAGES.map((s, i) => (
                  <li
                    key={s.label}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-white/50"
                  >
                    <span className="grid size-4.5 shrink-0 place-items-center bg-[#6366f1]/15 font-mono text-[9px] font-bold text-[#a5b4fc]">
                      {i + 1}
                    </span>
                    <span>
                      <span className="font-semibold text-white/85">{s.label}:</span>{" "}
                      {s.description}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

/** One-shot read of grievances for the tracking lookup. */
function useLocalStorageSnapshot<T>(key: string, fallback: T): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
