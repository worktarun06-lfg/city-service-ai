import { ServiceCard } from "@/components/services/ServiceCard";
import { StatusBadge } from "@/components/grievances/StatusTimeline";
import { CountUp, MetaLabel, Reveal } from "@/components/fx/Reveal";
import { getRecommendations } from "@/lib/recommend";
import {
  KEYS,
  useLocalStorage,
  type ActivityItem,
  type Booking,
  type Grievance,
  type PaymentRecord,
} from "@/lib/storage";
import { getServiceById, SERVICES } from "@/data/services";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router";

function timeOfDay(): string {
  const h = new Date().getHours();
  if (h < 12) return "GOOD MORNING.";
  if (h < 17) return "GOOD AFTERNOON.";
  return "GOOD EVENING.";
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activity] = useLocalStorage<ActivityItem[]>(KEYS.activity, []);
  const [grievances] = useLocalStorage<Grievance[]>(KEYS.grievances, []);
  const [savedIds] = useLocalStorage<string[]>(KEYS.saved, []);
  const [bookings] = useLocalStorage<Booking[]>(KEYS.bookings, []);
  const [payments] = useLocalStorage<PaymentRecord[]>(KEYS.payments, []);
  const [prefs] = useLocalStorage(KEYS.prefs, {
    city: "",
    language: "English",
    interests: [] as string[],
    notifyEmail: true,
    notifySms: false,
    notifyPush: true,
  });

  const savedServices = savedIds
    .map((id) => getServiceById(id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const activeGrievances = grievances.filter((g) => g.status !== "resolved");

  // Personalized recommendations from interests + activity
  const recommended = (() => {
    const interestQuery =
      prefs.interests.length > 0
        ? prefs.interests.join(" ")
        : activity
              .slice(0, 3)
              .map((a) => a.label)
              .join(" ") || "property tax birth certificate";
    const seen = new Set<string>();
    const recs: { id: string }[] = [];
    for (const source of [interestQuery, prefs.city || ""]) {
      for (const rec of getRecommendations(source, {}, 3)) {
        if (!seen.has(rec.service.id)) {
          seen.add(rec.service.id);
          recs.push({ id: rec.service.id });
        }
      }
    }
    return recs
      .map((r) => getServiceById(r.id))
      .filter((s): s is NonNullable<typeof s> => Boolean(s))
      .slice(0, 3);
  })();

  // Activity icon by kind
  const activityGlyph = (kind: ActivityItem["kind"]) => {
    switch (kind) {
      case "search":
        return "SCH";
      case "grievance":
        return "GRV";
      case "booking":
        return "BKG";
      case "payment":
        return "PAY";
      case "review":
        return "REV";
      case "post":
        return "PST";
      default:
        return "SYS";
    }
  };

  const metrics = [
    { value: bookings.filter((b) => b.status === "confirmed").length + servicesUsed(activity), label: "SERVICES USED", pad: 2 },
    { value: activeGrievances.length, label: "ACTIVE REQUESTS", pad: 2 },
    { value: savedServices.length, label: "SAVED SERVICES", pad: 2 },
    { value: payments.length, label: "PAYMENTS MADE", pad: 2 },
  ];

  return (
    <div className="pb-20 pt-24">
      {/* Header */}
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <MetaLabel status="online">My CityServ · Command Center</MetaLabel>
            <h1 className="mt-4 text-[clamp(2.4rem,6.5vw,5.5rem)] font-bold leading-[0.98] tracking-[-0.03em]">
              {timeOfDay()}
              <br />
              <span className="bg-gradient-to-r from-[#818cf8] to-[#c4b5fd] bg-clip-text text-transparent">
                HERE'S YOUR CITY.
              </span>
            </h1>
            {user?.name && (
              <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">
                Signed in as {user.name}
                {prefs.city ? ` · ${prefs.city}` : ""}
              </p>
            )}
          </div>
          <button
            onClick={() => navigate("/profile")}
            className="group inline-flex items-center gap-2 border border-white/12 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-white/60 transition-all hover:border-[#6366f1]/60 hover:text-white"
          >
            Preferences
            <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>

        {/* Big metrics */}
        <div className="mt-14 grid grid-cols-2 gap-px border border-white/[0.08] bg-white/[0.06] lg:grid-cols-4">
          {metrics.map((m, i) => (
            <div key={m.label} className="relative bg-[#050508] p-6 sm:p-8">
              <Reveal delay={i * 0.08} y={14}>
                <p className="font-mono text-5xl font-bold tracking-tight text-white sm:text-6xl">
                  <CountUp value={m.value} pad={m.pad} />
                </p>
                <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.22em] text-white/40">
                  {m.label}
                </p>
              </Reveal>
            </div>
          ))}
        </div>
      </div>

      {/* Panels */}
      <div className="mx-auto mt-12 w-full max-w-[1440px] px-5 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left column */}
          <div className="flex flex-col gap-6 lg:col-span-2">
            {/* Activity timeline — horizontal scroll on mobile, list on desktop */}
            <Panel
              title="RECENT ACTIVITY"
              meta="Timeline"
              action={
                activity.length > 0
                  ? { label: "AI Finder", onClick: () => navigate("/recommend") }
                  : undefined
              }
            >
              {activity.length === 0 ? (
                <EmptyBlock
                  text="No activity yet. Ask the AI finder a question or browse services — your history will appear here."
                  action={() => navigate("/recommend")}
                  actionLabel="Try the AI finder"
                />
              ) : (
                <ol className="relative flex flex-col">
                  {activity.slice(0, 6).map((item, i, arr) => (
                    <li key={item.id} className="relative flex gap-5 pb-5 last:pb-0">
                      {/* connector */}
                      {i < arr.length - 1 && (
                        <span className="absolute left-[5px] top-4 h-full w-px bg-white/[0.08]" />
                      )}
                      <span className="relative z-10 mt-1 size-[11px] shrink-0 rounded-full border-2 border-[#6366f1] bg-[#050508]" />
                      <div className="flex min-w-0 flex-1 items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-white/90">
                            {item.label}
                          </p>
                          <p className="mt-0.5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">
                            <span className="text-[#a5b4fc]/70">
                              {activityGlyph(item.kind)}
                            </span>
                            {item.detail}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-[10px] text-white/30">
                          {new Date(item.at).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                          }).toUpperCase()}
                        </span>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </Panel>

            {/* Appointments */}
            <Panel
              title="UPCOMING APPOINTMENTS"
              meta="Schedule"
              action={{ label: "Book new", onClick: () => navigate("/appointments") }}
            >
              {bookings.length === 0 ? (
                <EmptyBlock
                  text="No appointments booked. Reserve a slot at a service centre to skip the queue."
                  action={() => navigate("/appointments")}
                  actionLabel="Book a visit"
                />
              ) : (
                <div className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-2">
                  {bookings.slice(0, 5).map((b) => (
                    <div
                      key={b.id}
                      className="min-w-[240px] snap-start border border-white/[0.08] bg-white/[0.02] p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-bold text-[#a5b4fc]">
                          {b.id}
                        </span>
                        <Badge
                          status={b.status}
                        />
                      </div>
                      <p className="mt-2.5 truncate text-sm font-semibold text-white">
                        {b.serviceName}
                      </p>
                      <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">
                        {new Date(`${b.date}T00:00:00`).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                        }).toUpperCase()}{" "}
                        · {b.time}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </Panel>

            {/* Payments */}
            <Panel title="PAYMENT HISTORY" meta="Ledger">
              {payments.length === 0 ? (
                <EmptyBlock
                  text="No payments yet. Service fees paid through checkout will show here with receipts."
                />
              ) : (
                <ul className="flex flex-col">
                  {payments.slice(0, 4).map((p, i, arr) => (
                    <li
                      key={p.id}
                      className={cn(
                        "flex items-center justify-between gap-3 border-b border-white/[0.06] py-3 last:border-0 last:pb-0",
                        i === 0 && "pt-0",
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="font-mono text-[10px] font-bold text-[#a5b4fc]">
                          {p.id}
                        </span>
                        <span className="truncate text-sm text-white/85">
                          {p.serviceName}
                        </span>
                      </span>
                      <span className="shrink-0 font-mono text-sm font-bold text-white">
                        ₹{p.amount.toLocaleString("en-IN")}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            {/* Grievances */}
            <Panel
              title="ACTIVE GRIEVANCES"
              meta="Tracking"
              action={{ label: "View all", onClick: () => navigate("/grievances") }}
            >
              {activeGrievances.length === 0 ? (
                <EmptyBlock
                  text="No active grievances. Filed complaints and their live status will appear here."
                  action={() => navigate("/grievances")}
                  actionLabel="Report a problem"
                />
              ) : (
                <ul className="flex flex-col gap-2.5">
                  {activeGrievances.slice(0, 4).map((g) => (
                    <li
                      key={g.id}
                      className="flex flex-wrap items-center gap-3 border border-white/[0.07] px-4 py-3"
                    >
                      <span className="font-mono text-xs font-bold text-[#a5b4fc]">
                        {g.id}
                      </span>
                      <span className="text-sm font-medium text-white/90">
                        {g.category}
                      </span>
                      <StatusBadge status={g.status} />
                      <span className="ml-auto hidden font-mono text-[10px] uppercase tracking-[0.14em] text-white/35 sm:block">
                        {g.department}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>

          {/* Right column */}
          <div className="flex flex-col gap-6">
            {/* Recommended */}
            <div className="relative overflow-hidden border border-[#6366f1]/25 bg-[#6366f1]/[0.05] p-6">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "radial-gradient(ellipse 60% 50% at 50% 0%, rgba(99,102,241,0.12), transparent 70%)",
                }}
              />
              <div className="relative">
                <MetaLabel status="ready">For you</MetaLabel>
                <h2 className="mt-3 text-lg font-bold tracking-tight">
                  RECOMMENDED
                </h2>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">
                  Based on your location and activity
                </p>
                {recommended.length === 0 ? (
                  <p className="mt-4 text-sm font-light text-white/45">
                    Set your interests in preferences to get personalized
                    recommendations.
                  </p>
                ) : (
                  <ul className="mt-5 flex flex-col gap-2.5">
                    {recommended.map((s) => (
                      <li key={s.id}>
                        <button
                          onClick={() => navigate(`/services/${s.id}`)}
                          className="group flex w-full items-center gap-3 border border-white/[0.08] bg-[#050508]/60 p-3 text-left transition-all hover:border-[#6366f1]/50"
                        >
                          <s.icon className="size-4.5 shrink-0 text-[#a5b4fc]" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-white">
                              {s.name}
                            </span>
                            <span className="block truncate font-mono text-[10px] uppercase tracking-[0.14em] text-white/35">
                              {s.department}
                            </span>
                          </span>
                          <ArrowUpRight className="size-4 shrink-0 text-white/25 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#a5b4fc]" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Saved */}
            <Panel
              title="SAVED SERVICES"
              meta="Bookmarks"
              action={{ label: `${savedServices.length}`, onClick: () => navigate("/services") }}
            >
              {savedServices.length === 0 ? (
                <EmptyBlock text="Bookmark services from the directory to keep them one tap away." />
              ) : (
                <ul className="flex flex-col gap-2.5">
                  {savedServices.slice(0, 5).map((s) => (
                    <li key={s.id}>
                      <button
                        onClick={() => navigate(`/services/${s.id}`)}
                        className="flex w-full items-center gap-3 border border-white/[0.07] p-3 text-left transition-colors hover:border-[#6366f1]/50 hover:bg-[#6366f1]/[0.04]"
                      >
                        <s.icon className="size-4.5 shrink-0 text-[#a5b4fc]" />
                        <span className="truncate text-sm font-medium text-white/90">
                          {s.name}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        </div>

        {/* Explore */}
        <section className="mt-14 border-t border-white/[0.08] pt-10">
          <div className="flex items-center justify-between">
            <MetaLabel>Explore · More services</MetaLabel>
            <button
              onClick={() => navigate("/services")}
              className="group flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white/45 transition-colors hover:text-white"
            >
              Browse directory
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {SERVICES.slice(0, 4).map((s) => (
              <ServiceCard key={s.id} service={s} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

/** Big metric includes searches+views as "services used" */
function servicesUsed(activity: ActivityItem[]): number {
  return activity.filter((a) => a.kind === "search" || a.kind === "view").length;
}

function Badge({ status }: { status: string }) {
  const map: Record<string, string> = {
    confirmed: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
    completed: "border-[#6366f1]/40 bg-[#6366f1]/10 text-[#a5b4fc]",
    cancelled: "border-red-400/30 bg-red-400/10 text-red-300",
  };
  return (
    <span
      className={cn(
        "border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em]",
        map[status] ?? "border-white/15 text-white/50",
      )}
    >
      {status}
    </span>
  );
}

function Panel({
  title,
  meta,
  action,
  children,
}: {
  title: string;
  meta: string;
  action?: { label: string; onClick: () => void };
  children: React.ReactNode;
}) {
  return (
    <section className="border border-white/[0.08] bg-[#0b0b12]/70">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-6 py-4">
        <div className="flex items-center gap-4">
          <h2 className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-white">
            {title}
          </h2>
          <span className="hidden font-mono text-[9px] uppercase tracking-[0.2em] text-white/25 sm:block">
            {meta}
          </span>
        </div>
        {action && (
          <button
            onClick={action.onClick}
            className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#a5b4fc] transition-colors hover:text-white"
          >
            {action.label}
          </button>
        )}
      </div>
      <div className="px-6 py-5">{children}</div>
    </section>
  );
}

function EmptyBlock({
  text,
  action,
  actionLabel,
}: {
  text: string;
  action?: () => void;
  actionLabel?: string;
}) {
  return (
    <div className="border border-dashed border-white/10 px-4 py-8 text-center">
      <p className="mx-auto max-w-sm text-sm font-light text-white/40">{text}</p>
      {action && actionLabel && (
        <button
          onClick={action}
          className="mt-4 inline-flex items-center gap-2 border border-white/15 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white/70 transition-colors hover:border-[#6366f1]/60 hover:text-white"
        >
          {actionLabel}
          <ArrowRight className="size-3" />
        </button>
      )}
    </div>
  );
}
