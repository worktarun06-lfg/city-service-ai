import { CheckCircle2, Circle, Clock, Loader } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GrievanceStatus } from "@/lib/storage";

const STAGES: { key: GrievanceStatus; label: string; description: string }[] = [
  { key: "submitted", label: "Submitted", description: "Complaint received and logged" },
  { key: "assigned", label: "Assigned", description: "Routed to the responsible department" },
  { key: "in-progress", label: "In Progress", description: "Field team is acting on the issue" },
  { key: "resolved", label: "Resolved", description: "Issue closed after verification" },
];

const STAGE_ORDER: Record<GrievanceStatus, number> = {
  submitted: 0,
  assigned: 1,
  "in-progress": 2,
  resolved: 3,
};

export function StatusTimeline({ status }: { status: GrievanceStatus }) {
  const currentIndex = STAGE_ORDER[status];

  return (
    <ol className="relative flex flex-col gap-0 sm:gap-0">
      {STAGES.map((stage, idx) => {
        const done = idx < currentIndex;
        const active = idx === currentIndex;
        const isLast = idx === STAGES.length - 1;

        return (
          <li key={stage.key} className="relative flex gap-3.5 pb-6 last:pb-0">
            {/* Connector line */}
            {!isLast && (
              <span
                className={cn(
                  "absolute left-[13px] top-7 h-[calc(100%-1.75rem)] w-0.5 rounded-full",
                  done ? "bg-[#6366f1]" : "bg-white/[0.08]",
                )}
              />
            )}

            {/* Icon */}
            <span
              className={cn(
                "relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full border-2 bg-[#050508]",
                done && "border-[#6366f1] bg-[#6366f1] text-white",
                active && "border-[#a5b4fc] text-[#a5b4fc]",
                !done && !active && "border-white/15 text-white/30",
              )}
            >
              {done ? (
                <CheckCircle2 className="size-4" />
              ) : active ? (
                status === "resolved" ? (
                  <CheckCircle2 className="size-4" />
                ) : (
                  <Loader className="size-3.5 animate-spin [animation-duration:2.5s]" />
                )
              ) : (
                <Circle className="size-2.5" />
              )}
            </span>

            {/* Text */}
            <div className="pt-0.5">
              <p
                className={cn(
                  "text-sm font-semibold",
                  done && "text-[#a5b4fc]",
                  active && "text-white",
                  !done && !active && "text-white/35",
                )}
              >
                {stage.label}
                {active && status !== "resolved" && (
                  <span className="ml-2 bg-[#6366f1]/15 px-2 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-[#a5b4fc]">
                    Current
                  </span>
                )}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-white/40">
                {stage.description}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function StatusBadge({ status }: { status: GrievanceStatus }) {
  const styles: Record<GrievanceStatus, string> = {
    submitted: "border-sky-400/30 bg-sky-400/10 text-sky-300",
    assigned: "border-violet-400/30 bg-violet-400/10 text-violet-300",
    "in-progress": "border-amber-400/30 bg-amber-400/10 text-amber-300",
    resolved: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  };
  const label = STAGES.find((s) => s.key === status)?.label ?? status;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em]",
        styles[status],
      )}
    >
      {status === "in-progress" ? (
        <Clock className="size-3" />
      ) : (
        <CheckCircle2 className="size-3" />
      )}
      {label}
    </span>
  );
}
