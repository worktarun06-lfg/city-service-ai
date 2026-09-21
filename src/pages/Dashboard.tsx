import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ServiceCard } from "@/components/services/ServiceCard";
import { StatusBadge } from "@/components/grievances/StatusTimeline";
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
import {
  Activity,
  Bookmark,
  CalendarClock,
  CircleDollarSign,
  FileText,
  Inbox,
  LayoutDashboard,
  ListChecks,
  Megaphone,
  MessageSquareText,
  Search,
  Settings2,
  Sparkles,
} from "lucide-react";
import { useNavigate } from "react-router";

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between">
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-5" />
        </span>
        <span className="text-3xl font-extrabold tracking-tight">{value}</span>
      </div>
      <p className="mt-3 text-sm font-medium">{label}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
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

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
            <LayoutDashboard className="size-4" />
My CITYServ
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Welcome back{user?.name ? `, ${user.name}` : ""}!
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {prefs.city
              ? `Showing services and updates for ${prefs.city}.`
              : "Set your city and interests to personalize this dashboard."}
          </p>
        </div>
        <Button className="gap-2 bg-gradient-to-r from-primary to-chart-2" onClick={() => navigate("/profile")}>
          <Settings2 className="size-4" />
          Preferences
        </Button>
      </div>

      {/* Stats */}
      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={CalendarClock}
          label="Appointments"
          value={bookings.filter((b) => b.status === "confirmed").length}
          hint={`${bookings.length} booked all-time`}
        />
        <StatCard
          icon={CircleDollarSign}
          label="Payments"
          value={payments.length}
          hint={
            payments.length > 0
              ? `₹${payments.reduce((s, p) => s + p.amount, 0).toLocaleString("en-IN")} total paid`
              : "No fees paid yet"
          }
        />
        <StatCard
          icon={Megaphone}
          label="Active Grievances"
          value={activeGrievances.length}
          hint={`${grievances.length} total filed`}
        />
        <StatCard
          icon={Bookmark}
          label="Saved Services"
          value={savedServices.length}
          hint="Bookmarked for later"
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Left column */}
        <div className="flex flex-col gap-6 lg:col-span-2">
          {/* Recent activity */}
          <section className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
              <Activity className="size-5 text-primary" />
              Recent Activity
            </h2>
            {activity.length === 0 ? (
              <div className="mt-4 flex flex-col items-center rounded-xl border border-dashed border-border px-4 py-10 text-center">
                <MessageSquareText className="size-7 text-muted-foreground/50" />
                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                  No activity yet. Ask the AI assistant a question or browse
                  services — your history will appear here.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => navigate("/recommend")}
                >
                  <Sparkles className="size-4" />
                  Try the AI finder
                </Button>
              </div>
            ) : (
              <ul className="mt-4 flex flex-col gap-2.5">
                {activity.slice(0, 6).map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center gap-3 rounded-xl border border-border/60 px-4 py-3"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      {item.kind === "search" ? (
                        <Search className="size-4" />
                      ) : item.kind === "grievance" ? (
                        <Megaphone className="size-4" />
                      ) : item.kind === "booking" ? (
                        <CalendarClock className="size-4" />
                      ) : item.kind === "payment" ? (
                        <CircleDollarSign className="size-4" />
                      ) : item.kind === "review" || item.kind === "post" ? (
                        <MessageSquareText className="size-4" />
                      ) : (
                        <FileText className="size-4" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.detail}</p>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {new Date(item.at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Upcoming appointments */}
          <section className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
                <CalendarClock className="size-5 text-primary" />
                Upcoming Appointments
              </h2>
              <Button variant="ghost" size="sm" onClick={() => navigate("/appointments")}>
                Book new
              </Button>
            </div>
            {bookings.length === 0 ? (
              <div className="mt-4 flex flex-col items-center rounded-xl border border-dashed border-border px-4 py-10 text-center">
                <CalendarClock className="size-7 text-muted-foreground/50" />
                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                  No appointments booked. Reserve a slot at a service centre to
                  skip the queue.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => navigate("/appointments")}
                >
                  Book a visit
                </Button>
              </div>
            ) : (
              <ul className="mt-4 flex flex-col gap-3">
                {bookings.slice(0, 3).map((b) => (
                  <li
                    key={b.id}
                    className="flex flex-wrap items-center gap-3 rounded-xl border border-border/60 px-4 py-3"
                  >
                    <span className="font-mono text-xs font-bold text-primary">{b.id}</span>
                    <span className="text-sm font-medium">{b.serviceName}</span>
                    <Badge
                      variant="secondary"
                      className={cn(
                        b.status === "cancelled" && "bg-destructive/10 text-destructive",
                        b.status === "completed" && "bg-emerald-100 text-emerald-700",
                      )}
                    >
                      {b.status}
                    </Badge>
                    <span className="ml-auto text-xs text-muted-foreground">
                      {new Date(`${b.date}T00:00:00`).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}{" "}
                      · {b.time}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Payments history */}
          <section className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
              <CircleDollarSign className="size-5 text-primary" />
              Payment History
            </h2>
            {payments.length === 0 ? (
              <div className="mt-4 flex flex-col items-center rounded-xl border border-dashed border-border px-4 py-8 text-center">
                <p className="max-w-sm text-sm text-muted-foreground">
                  No payments yet. Service fees paid through checkout will show
                  here with receipts.
                </p>
              </div>
            ) : (
              <ul className="mt-4 flex flex-col gap-2.5">
                {payments.slice(0, 4).map((p) => (
                  <li
                    key={p.id}
                    className="flex flex-wrap items-center gap-3 rounded-xl border border-border/60 px-4 py-3"
                  >
                    <span className="font-mono text-xs font-bold text-primary">{p.id}</span>
                    <span className="text-sm font-medium">{p.serviceName}</span>
                    <span className="ml-auto text-sm font-bold">
                      ₹{p.amount.toLocaleString("en-IN")}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Active grievances */}
          <section className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
                <Inbox className="size-5 text-primary" />
                Active Grievances
              </h2>
              <Button variant="ghost" size="sm" onClick={() => navigate("/grievances")}>
                View all
              </Button>
            </div>
            {activeGrievances.length === 0 ? (
              <div className="mt-4 flex flex-col items-center rounded-xl border border-dashed border-border px-4 py-10 text-center">
                <ListChecks className="size-7 text-muted-foreground/50" />
                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                  No active grievances. Filed complaints and their live status
                  will appear here.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => navigate("/grievances")}
                >
                  <Megaphone className="size-4" />
                  Report a problem
                </Button>
              </div>
            ) : (
              <ul className="mt-4 flex flex-col gap-3">
                {activeGrievances.slice(0, 4).map((g) => (
                  <li
                    key={g.id}
                    className="flex flex-wrap items-center gap-3 rounded-xl border border-border/60 px-4 py-3"
                  >
                    <span className="font-mono text-xs font-bold text-primary">{g.id}</span>
                    <span className="text-sm font-medium">{g.category}</span>
                    <StatusBadge status={g.status} />
                    <span className="ml-auto hidden text-xs text-muted-foreground sm:block">
                      {g.department}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-6">
          {/* Recommended */}
          <section className="rounded-2xl border border-primary/20 bg-gradient-to-b from-primary/[0.05] to-card p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
              <Sparkles className="size-5 text-primary" />
              Recommended For You
            </h2>
            {recommended.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Set your interests in preferences to get personalized
                recommendations.
              </p>
            ) : (
              <>
                <p className="mt-1 text-xs text-muted-foreground">
                  Based on your location and previous activity…
                </p>
                <ul className="mt-4 flex flex-col gap-3">
                  {recommended.map((s) => (
                    <li key={s.id}>
                      <button
                        onClick={() => navigate(`/services/${s.id}`)}
                        className="flex w-full items-center gap-3 rounded-xl border border-border/60 bg-card p-3 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <s.icon className="size-4.5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">
                            {s.name}
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {s.department}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          {/* Saved services */}
          <section className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
                <Bookmark className="size-5 text-primary" />
                Saved Services
              </h2>
              <Badge variant="secondary">{savedServices.length}</Badge>
            </div>
            {savedServices.length === 0 ? (
              <div className="mt-4 flex flex-col items-center rounded-xl border border-dashed border-border px-4 py-10 text-center">
                <Bookmark className="size-7 text-muted-foreground/50" />
                <p className="mt-2 max-w-xs text-sm text-muted-foreground">
                  Bookmark services from the directory to keep them one tap
                  away.
                </p>
              </div>
            ) : (
              <ul className="mt-4 flex flex-col gap-2.5">
                {savedServices.slice(0, 5).map((s) => (
                  <li key={s.id}>
                    <button
                      onClick={() => navigate(`/services/${s.id}`)}
                      className="flex w-full items-center gap-3 rounded-xl border border-border/60 p-3 text-left transition-colors hover:border-primary/40 hover:bg-primary/[0.03]"
                    >
                      <s.icon className="size-4.5 shrink-0 text-primary" />
                      <span className="truncate text-sm font-medium">{s.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      {/* Explore */}
      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold tracking-tight">Explore more services</h2>
          <Button variant="ghost" size="sm" onClick={() => navigate("/services")}>
            Browse directory
          </Button>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {SERVICES.slice(0, 4).map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </div>
      </section>
    </div>
  );
}
