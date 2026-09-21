import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { GrievanceForm } from "@/components/grievances/GrievanceForm";
import { StatusTimeline, StatusBadge } from "@/components/grievances/StatusTimeline";
import { KEYS, readStorage, useLocalStorage, type Grievance } from "@/lib/storage";
import {
  BadgeCheck,
  FileSearch,
  Inbox,
  Landmark,
  ListChecks,
  Megaphone,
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
      readStorage<Grievance[]>(KEYS.grievances, []).find(
        (g) => g.id.toLowerCase() === trackId.trim().toLowerCase(),
      ) ?? null;
    setTracked(found ?? "not-found");
    if (!found) {
      toast.error("No complaint found with that ID.");
    }
  };

  const handleSuccess = (g: Grievance) => {
    setSubmitted(g);
    toast.success("Complaint submitted successfully", {
      description: `Tracking ID: ${g.id}`,
      duration: 6000,
    });
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="mx-auto max-w-2xl text-center">
        <Badge variant="outline" className="gap-1.5 border-primary/25 bg-primary/5 text-primary">
          <Megaphone className="size-3.5" />
          Grievance Cell
        </Badge>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Report a City Problem
        </h1>
        <p className="mt-3 text-muted-foreground">
          Report roads, street lights, garbage, water supply, drainage, noise,
          or any other civic issue — and track it until it's resolved.
        </p>
      </div>

      {/* Success banner */}
      {submitted && (
        <div className="mt-8 overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50 shadow-sm">
          <div className="flex flex-col items-center gap-3 p-6 text-center sm:p-8">
            <span className="flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <BadgeCheck className="size-7" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-emerald-900">
                Complaint submitted successfully
              </h2>
              <p className="mt-1.5 text-sm text-emerald-800/80">
                Your complaint has been logged and routed to{" "}
                <span className="font-semibold">{submitted.department}</span>.
                Keep your tracking ID safe — you'll need it for status updates.
              </p>
            </div>
            <div className="mt-1 rounded-xl border border-emerald-300 bg-white px-5 py-3">
              <p className="text-xs font-medium uppercase tracking-wide text-emerald-700/70">
                Complaint ID
              </p>
              <p className="mt-0.5 font-mono text-xl font-bold tracking-wide text-emerald-900">
                {submitted.id}
              </p>
            </div>
            <p className="text-xs text-emerald-800/70">
              First response expected within 72 hours. Updates are sent to your
              contact details.
            </p>
          </div>
        </div>
      )}

      <div className="mt-10 grid gap-8 lg:grid-cols-5">
        {/* Form */}
        <section className="lg:col-span-3">
          <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
              <Megaphone className="size-5 text-primary" />
              Submit a new grievance
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Fields marked * are required. Your complaint goes straight to the
              responsible department.
            </p>
            <div className="mt-5">
              <GrievanceForm onSuccess={handleSuccess} />
            </div>
          </div>
        </section>

        {/* Track + recent */}
        <aside className="flex flex-col gap-6 lg:col-span-2">
          {/* Tracking */}
          <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
              <FileSearch className="size-5 text-primary" />
              Track a complaint
            </h2>
            <form onSubmit={handleTrack} className="mt-4 flex gap-2">
              <Input
                value={trackId}
                onChange={(e) => setTrackId(e.target.value)}
                placeholder="e.g. GRV-2026-10482"
                className="font-mono"
                aria-label="Complaint ID"
              />
              <Button type="submit" className="shrink-0">
                Track
              </Button>
            </form>

            {tracked === "not-found" && (
              <div className="mt-4 rounded-xl border border-dashed border-destructive/40 bg-destructive/[0.04] p-4 text-center">
                <SearchX className="mx-auto size-6 text-destructive/70" />
                <p className="mt-2 text-sm font-medium text-destructive">
                  No complaint found
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Check the ID — it looks like GRV-2026-10482. Note: only
                  complaints from this browser are stored.
                </p>
              </div>
            )}

            {tracked && tracked !== "not-found" && (
              <div className="mt-5 rounded-xl border border-border/60 bg-muted/30 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-sm font-bold">{tracked.id}</p>
                  <StatusBadge status={tracked.status} />
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {tracked.category} · {tracked.location}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {tracked.department}
                </p>
                <Separator className="my-4" />
                <StatusTimeline status={tracked.status} />
              </div>
            )}
          </div>

          {/* My grievances */}
          <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
              <Inbox className="size-5 text-primary" />
              My grievances ({grievances.length})
            </h2>
            {grievances.length === 0 ? (
              <div className="mt-4 flex flex-col items-center rounded-xl border border-dashed border-border px-4 py-8 text-center">
                <ListChecks className="size-6 text-muted-foreground/50" />
                <p className="mt-2 text-sm text-muted-foreground">
                  No grievances yet. Submitted complaints appear here and on
                  your dashboard.
                </p>
              </div>
            ) : (
              <ul className="mt-4 flex flex-col gap-3">
                {grievances.slice(0, 4).map((g) => (
                  <li key={g.id}>
                    <button
                      onClick={() => {
                        setTrackId(g.id);
                        setTracked(g);
                      }}
                      className="w-full rounded-xl border border-border/60 p-3.5 text-left transition-colors hover:border-primary/40 hover:bg-primary/[0.03]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold">{g.id}</span>
                        <StatusBadge status={g.status} />
                      </div>
                      <p className="mt-1.5 line-clamp-1 text-sm font-medium">
                        {g.category}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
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
          <div className="rounded-2xl border border-primary/20 bg-primary/[0.04] p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold">
              <Landmark className="size-4 text-primary" />
              What happens after I submit?
            </h3>
            <ol className="mt-3 flex flex-col gap-2">
              {TRACKING_STAGES.map((s, i) => (
                <li key={s.label} className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground">
                  <span className="flex size-4.5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[9px] font-bold text-primary">
                    {i + 1}
                  </span>
                  <span>
                    <span className="font-semibold text-foreground">{s.label}:</span>{" "}
                    {s.description}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
