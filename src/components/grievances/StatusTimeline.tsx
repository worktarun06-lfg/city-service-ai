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
                  done ? "bg-primary" : "bg-border",
                )}
              />
            )}

            {/* Icon */}
            <span
              className={cn(
                "relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full border-2 bg-card",
                done && "border-primary bg-primary text-white",
                active && "border-primary text-primary",
                !done && !active && "border-border text-muted-foreground",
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
                  done && "text-primary",
                  active && "text-foreground",
                  !done && !active && "text-muted-foreground",
                )}
              >
                {stage.label}
                {active && status !== "resolved" && (
                  <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                    Current
                  </span>
                )}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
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
    submitted: "bg-blue-100 text-blue-700 border-blue-200",
    assigned: "bg-violet-100 text-violet-700 border-violet-200",
    "in-progress": "bg-amber-100 text-amber-700 border-amber-200",
    resolved: "bg-emerald-100 text-emerald-700 border-emerald-200",
  };
  const label = STAGES.find((s) => s.key === status)?.label ?? status;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize",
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
