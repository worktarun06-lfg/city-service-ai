import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MetaLabel } from "@/components/fx/Reveal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "@/components/grievances/StatusTimeline";
import { SERVICES } from "@/data/services";
import {
  KEYS,
  readStorage,
  updateBookingStatus,
  useLocalStorage,
  removeReview,
  type Booking,
  type BookingStatus,
  type Grievance,
  type PaymentRecord,
  type RecentSearch,
  type Review,
} from "@/lib/storage";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as ReTooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BadgeCheck,
  Building2,
  CalendarClock,
  CheckCircle2,
  Inbox,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import { useMemo } from "react";
import { toast } from "sonner";

// Deterministic mock analytics so charts don't jump between renders
const MONTHLY_REQUESTS = [
  { month: "Apr", requests: 820 },
  { month: "May", requests: 940 },
  { month: "Jun", requests: 1130 },
  { month: "Jul", requests: 1010 },
  { month: "Aug", requests: 1240 },
  { month: "Sep", requests: 1420 },
];

const AI_STATS = {
  queriesAnswered: 18400,
  avgRelevance: 87,
  topMatchRate: 91,
};

const PIE_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "oklch(0.75 0.12 300)",
];

export default function Admin() {
  const grievances = readStorage<Grievance[]>(KEYS.grievances, []);
  const searches = readStorage<RecentSearch[]>(KEYS.searches, []);
  const [bookings, setBookings] = useLocalStorage<Booking[]>(KEYS.bookings, []);
  const [payments] = useLocalStorage<PaymentRecord[]>(KEYS.payments, []);
  const [reviews, setReviews] = useLocalStorage<Review[]>(KEYS.reviews, []);

  const stats = useMemo(() => {
    const resolved = grievances.filter((g) => g.status === "resolved").length;
    return {
      citizens: 48210 + searches.length,
      requests: 128400 + searches.length * 3,
      active: grievances.filter((g) => g.status !== "resolved").length + 312,
      resolved: 74200 + resolved,
    };
  }, [grievances, searches]);

  const serviceUsage = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of searches) {
      if (s.topServiceId) {
        counts.set(s.topServiceId, (counts.get(s.topServiceId) ?? 0) + 1);
      }
    }
    // Blend with seeded demo values so the chart is never empty
    const seeds: [string, number][] = [
      ["property-tax", 4200],
      ["birth-certificate", 3850],
      ["driving-licence-renewal", 3520],
      ["waste-complaint", 3110],
      ["street-light", 2840],
      ["address-change", 2410],
    ];
    return seeds.map(([id, base]) => ({
      name: SERVICES.find((s) => s.id === id)?.name.split(" ").slice(0, 2).join(" ") ?? id,
      value: base + (counts.get(id) ?? 0) * 10,
    }));
  }, [searches]);

  const grievancesByCategory = useMemo(() => {
    const counts = new Map<string, number>();
    const seed: [string, number][] = [
      ["Roads", 214],
      ["Garbage", 186],
      ["Street lights", 152],
      ["Water supply", 118],
      ["Drainage", 94],
      ["Noise", 61],
    ];
    for (const [cat, base] of seed) {
      counts.set(cat, base);
    }
    for (const g of grievances) {
      counts.set(g.category, (counts.get(g.category) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, value]) => ({ name, value }));
  }, [grievances]);

  const deptRequests = useMemo(
    () =>
      [
        { name: "Municipal Corp.", value: 38200 },
        { name: "Revenue Dept.", value: 29100 },
        { name: "RTO", value: 24600 },
        { name: "Water Board", value: 17400 },
        { name: "Public Works", value: 13900 },
        { name: "Police", value: 5200 },
      ].sort((a, b) => b.value - a.value),
    [],
  );

  return (
    <div className="mx-auto w-full max-w-7xl px-5 pb-20 pt-24 sm:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <MetaLabel status="online">Staff Console · Restricted</MetaLabel>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Admin Dashboard
          </h1>
          <p className="mt-2 max-w-xl text-sm font-light text-white/50">
            Operational view of customer activity, AI performance, and grievance
            load across departments. Figures blend platform-wide demo data with
            your local activity.
          </p>
        </div>
        <Button
          variant="outline"
          className="rounded-[4px] border-white/15 bg-transparent font-mono text-[11px] uppercase tracking-[0.14em] text-white hover:bg-white/5 hover:text-white"
          onClick={() =>
            toast.info("Export queued", {
              description: "CSV export is mocked in this demo.",
            })
          }
        >
          Export report
        </Button>
      </div>

      {/* Stats */}
      <div className="mt-8 grid grid-cols-2 gap-px border border-white/[0.08] bg-white/[0.06] lg:grid-cols-4">
        {[
          { icon: Users, label: "Total customers", value: stats.citizens.toLocaleString() },
          { icon: Inbox, label: "Service requests", value: stats.requests.toLocaleString() },
          { icon: Building2, label: "Open reports", value: stats.active.toLocaleString() },
          { icon: CheckCircle2, label: "Resolved reports", value: stats.resolved.toLocaleString() },
        ].map((s) => (
          <div key={s.label} className="bg-[#050508] p-5 sm:p-6">
            <s.icon className="size-5 text-[#a5b4fc]/70" />
            <p className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {s.value}
            </p>
            <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.18em] text-white/40">
              {s.label}
            </p>
          </div>
        ))}
      </div>

      {/* AI stats strip */}
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {[
          { label: "AI queries answered", value: AI_STATS.queriesAnswered.toLocaleString() },
          { label: "Avg. recommendation relevance", value: `${AI_STATS.avgRelevance}%` },
          { label: "Top-match acceptance rate", value: `${AI_STATS.topMatchRate}%` },
        ].map((s) => (
          <div
            key={s.label}
            className="flex items-center gap-3 border border-[#6366f1]/25 bg-[#6366f1]/[0.05] p-4"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-[4px] bg-[#6366f1] text-white">
              <Sparkles className="size-4.5" />
            </span>
            <div>
              <p className="text-lg font-bold leading-none text-white">{s.value}</p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                {s.label}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Monthly requests */}
        <section className="border border-white/[0.08] bg-[#0b0b12]/70 p-5">
          <h2 className="text-base font-bold text-white">Monthly service requests</h2>
          <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
            Last 6 months, all channels
          </p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_REQUESTS}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} stroke="var(--muted-foreground)" />
                <YAxis tickLine={false} axisLine={false} fontSize={12} stroke="var(--muted-foreground)" />
                <ReTooltip
                  cursor={{ fill: "var(--accent)" }}
                  contentStyle={{ borderRadius: 12, border: "1px solid var(--border)" }}
                />
                <Bar dataKey="requests" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Reports by category */}
        <section className="border border-white/[0.08] bg-[#0b0b12]/70 p-5">
          <h2 className="text-base font-bold text-white">Reports by category</h2>
          <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
            Current quarter, all wards
          </p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={grievancesByCategory} layout="vertical" margin={{ left: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tickLine={false} axisLine={false} fontSize={12} stroke="var(--muted-foreground)" />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={92}
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  stroke="var(--muted-foreground)"
                />
                <ReTooltip
                  cursor={{ fill: "var(--accent)" }}
                  contentStyle={{ borderRadius: 12, border: "1px solid var(--border)" }}
                />
                <Bar dataKey="value" fill="var(--chart-2)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Service usage pie */}
        <section className="border border-white/[0.08] bg-[#0b0b12]/70 p-5">
          <h2 className="text-base font-bold text-white">Service usage share</h2>
          <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
            Top 6 services this month
          </p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={serviceUsage}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  strokeWidth={0}
                >
                  {serviceUsage.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <ReTooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 grid grid-cols-2 gap-1.5 text-xs text-muted-foreground">
            {serviceUsage.map((s, i) => (
              <li key={s.name} className="flex items-center gap-1.5">
                <span
                  className="size-2.5 rounded-full"
                  style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
                />
                {s.name}
              </li>
            ))}
          </ul>
        </section>

        {/* Departments */}
        <section className="border border-white/[0.08] bg-[#0b0b12]/70 p-5">
          <h2 className="text-base font-bold text-white">Most requested departments</h2>
          <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
            Requests routed this year
          </p>
          <div className="mt-4 flex flex-col gap-3">
            {deptRequests.map((d, i) => {
              const max = deptRequests[0].value;
              return (
                <div key={d.name}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-white/85">{d.name}</span>
                    <span className="font-mono text-white/45">
                      {d.value.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(d.value / max) * 100}%`,
                        background: PIE_COLORS[i % PIE_COLORS.length],
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Management tables */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Bookings management */}
        <section className="overflow-hidden border border-white/[0.08] bg-[#0b0b12]/70">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <CalendarClock className="size-4.5 text-[#a5b4fc]" />
              Bookings ({bookings.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] text-left font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">
                  <th className="px-5 py-2.5 font-medium">Ref</th>
                  <th className="px-5 py-2.5 font-medium">Service / slot</th>
                  <th className="px-5 py-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-5 py-8 text-center text-sm font-light text-white/40">
                      No bookings yet.
                    </td>
                  </tr>
                )}
                {bookings.slice(0, 6).map((b) => (
                  <tr key={b.id} className="border-b border-white/[0.04] last:border-0">
                    <td className="px-5 py-3 font-mono text-xs font-semibold">{b.id}</td>
                    <td className="px-5 py-3">
                      <p className="font-medium">{b.serviceName}</p>
                      <p className="text-xs text-white/40">
                        {b.date} · {b.time} · {b.location}
                      </p>
                    </td>
                    <td className="px-5 py-3">
                      <Select
                        value={b.status}
                        onValueChange={(v) => {
                          updateBookingStatus(b.id, v as BookingStatus);
                          setBookings((prev) =>
                            prev.map((x) => (x.id === b.id ? { ...x, status: v as BookingStatus } : x)),
                          );
                          toast.success(`Booking ${b.id} marked ${v}`);
                        }}
                      >
                        <SelectTrigger size="sm" className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="confirmed">confirmed</SelectItem>
                          <SelectItem value="completed">completed</SelectItem>
                          <SelectItem value="cancelled">cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Reviews moderation */}
        <section className="overflow-hidden border border-white/[0.08] bg-[#0b0b12]/70">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <Star className="size-4.5 text-[#a5b4fc]" />
              Reviews moderation ({reviews.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] text-left font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">
                  <th className="px-5 py-2.5 font-medium">Rating</th>
                  <th className="px-5 py-2.5 font-medium">Review</th>
                  <th className="px-5 py-2.5 font-medium">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {reviews.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-5 py-8 text-center text-sm font-light text-white/40">
                      No reviews posted yet.
                    </td>
                  </tr>
                )}
                {reviews.slice(0, 6).map((r) => (
                  <tr key={r.id} className="border-b border-white/[0.04] last:border-0">
                    <td className="px-5 py-3">
                      <span className="flex items-center gap-1">
                        <Star className="size-3.5 fill-amber-400 text-amber-400" />
                        {r.rating}
                      </span>
                    </td>
                    <td className="max-w-[240px] px-5 py-3 text-white/80">
                      <p className="truncate">{r.text}</p>
                      <p className="text-xs text-white/40">
                        {r.author} · {SERVICES.find((s) => s.id === r.serviceId)?.name ?? "Service"}
                      </p>
                    </td>
                    <td className="px-5 py-3">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Remove review"
                        onClick={() => {
                          removeReview(r.id);
                          setReviews((prev) => prev.filter((x) => x.id !== r.id));
                          toast.success("Review removed");
                        }}
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Payments ledger */}
        <section className="overflow-hidden border border-white/[0.08] bg-[#0b0b12]/70 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <BadgeCheck className="size-4.5 text-[#a5b4fc]" />
              Payments received ({payments.length})
            </h2>
            <span className="text-sm font-bold text-white">
              ₹{payments.reduce((s, p) => s + p.amount, 0).toLocaleString("en-IN")} collected
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] text-left font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">
                  <th className="px-5 py-2.5 font-medium">Receipt</th>
                  <th className="px-5 py-2.5 font-medium">Service</th>
                  <th className="px-5 py-2.5 font-medium">Method</th>
                  <th className="px-5 py-2.5 font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {payments.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-sm font-light text-white/40">
                      No payments recorded on this device yet.
                    </td>
                  </tr>
                )}
                {payments.slice(0, 8).map((p) => (
                  <tr key={p.id} className="border-b border-white/[0.04] last:border-0">
                    <td className="px-5 py-3 font-mono text-xs font-semibold">{p.id}</td>
                    <td className="px-5 py-3">{p.serviceName}</td>
                    <td className="px-5 py-3 uppercase text-white/45">{p.method}</td>
                    <td className="px-5 py-3 font-bold">₹{p.amount.toLocaleString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Tables */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Recent requests */}
        <section className="overflow-hidden border border-white/[0.08] bg-[#0b0b12]/70">
          <div className="border-b border-white/[0.06] px-5 py-4">
            <h2 className="text-base font-bold text-white">Recent service requests</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] text-left font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">
                  <th className="px-5 py-2.5 font-medium">Query</th>
                  <th className="px-5 py-2.5 font-medium">Top match</th>
                  <th className="px-5 py-2.5 font-medium">When</th>
                </tr>
              </thead>
              <tbody>
                {searches.slice(0, 5).map((s) => (
                  <tr key={`${s.at}`} className="border-b border-white/[0.04] last:border-0">
                    <td className="max-w-[220px] truncate px-5 py-3 text-white/80">{s.query}</td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {s.topServiceId
                        ? SERVICES.find((x) => x.id === s.topServiceId)?.name ?? "—"
                        : "—"}
                    </td>
                    <td className="px-5 py-3 text-xs text-muted-foreground">
                      {new Date(s.at).toLocaleString("en-IN", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                  </tr>
                ))}
                {searches.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-5 py-8 text-center text-sm font-light text-white/40">
                      No local searches yet — try the AI finder to populate this
                      table.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Recent reports */}
        <section className="overflow-hidden border border-white/[0.08] bg-[#0b0b12]/70">
          <div className="border-b border-white/[0.06] px-5 py-4">
            <h2 className="text-base font-bold text-white">Recent reports</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] text-left font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">
                  <th className="px-5 py-2.5 font-medium">ID</th>
                  <th className="px-5 py-2.5 font-medium">Category</th>
                  <th className="px-5 py-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {grievances.slice(0, 5).map((g) => (
                  <tr key={g.id} className="border-b border-white/[0.04] last:border-0">
                    <td className="px-5 py-3 font-mono text-xs font-semibold">{g.id}</td>
                    <td className="px-5 py-3">{g.category}</td>
                    <td className="px-5 py-3">
                      <StatusBadge status={g.status} />
                    </td>
                  </tr>
                ))}
                {grievances.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-5 py-8 text-center text-sm font-light text-white/40">
                      No reports filed from this browser yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
