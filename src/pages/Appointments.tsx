import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SERVICES, getServiceById } from "@/data/services";
import { KEYS, createBooking, readStorage, useLocalStorage, type Booking } from "@/lib/storage";
import { cn } from "@/lib/utils";
import {
  AlarmClock,
  BadgeCheck,
  CalendarClock,
  CalendarDays,
  MapPin,
  ScanSearch,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { toast } from "sonner";

const TIME_SLOTS = [
  "09:30", "10:00", "10:30", "11:00", "11:30", "12:00",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
];

const CENTRES = [
  "City Hall — Citizen Facilitation Centre",
  "Ward 12 Service Centre",
  "RTO Head Office",
  "Water Board Zonal Office",
];

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function maxISO(): string {
  const d = new Date();
  d.setDate(d.getDate() + 60);
  return d.toISOString().slice(0, 10);
}

function prettyDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function Appointments() {
  const [bookings] = useLocalStorage<Booking[]>(KEYS.bookings, []);
  const [searchParams] = useSearchParams();
  const [serviceId, setServiceId] = useState<string>(
    () => searchParams.get("service") ?? "",
  );
  const [date, setDate] = useState(todayISO());
  const [time, setTime] = useState("");
  const [location, setLocation] = useState(CENTRES[0]);
  const [contact, setContact] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<Booking | null>(null);
  const [trackRef, setTrackRef] = useState("");
  const [tracked, setTracked] = useState<Booking | null | "not-found">(null);

  const service = serviceId ? getServiceById(serviceId) : undefined;

  const takenSlots = useMemo(() => {
    return new Set(
      bookings
        .filter((b) => b.date === date && b.location === location)
        .map((b) => b.time),
    );
  }, [bookings, date, location]);

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceId) {
      toast.error("Choose the service your appointment is for.");
      return;
    }
    if (!time) {
      toast.error("Pick a time slot.");
      return;
    }
    if (!/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(contact.trim()) && !/^\+?[\d\s-]{8,}$/.test(contact.trim())) {
      toast.error("Enter a valid email or phone number for confirmation.");
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      const booking = createBooking({
        serviceId,
        serviceName: service!.name,
        department: service!.department,
        location,
        date,
        time,
        notes: notes.trim(),
        contact: contact.trim(),
      });
      setSubmitting(false);
      setConfirmed(booking);
      toast.success("Appointment confirmed", {
        description: `${booking.id} · ${prettyDate(booking.date)} at ${booking.time}`,
      });
    }, 800);
  };

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const found =
      readStorage<Booking[]>(KEYS.bookings, []).find(
        (b) => b.id.toLowerCase() === trackRef.trim().toLowerCase(),
      ) ?? null;
    setTracked(found ?? "not-found");
    if (!found) toast.error("No appointment found with that reference.");
  };

  const upcoming = bookings
    .filter((b) => b.status === "confirmed")
    .slice(0, 3);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="mx-auto max-w-2xl text-center">
        <Badge variant="outline" className="gap-1.5 border-primary/25 bg-primary/5 text-primary">
          <CalendarDays className="size-3.5" />
          Appointments
        </Badge>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Book an office visit
        </h1>
        <p className="mt-3 text-muted-foreground">
          Reserve a time slot at a citizen service centre so you never wait in a
          queue. Bring the documents listed on the service page.
        </p>
      </div>

      {/* Confirmation */}
      {confirmed && (
        <div className="mt-8 overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50 shadow-sm">
          <div className="flex flex-col items-center gap-3 p-6 text-center sm:p-8">
            <span className="flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <BadgeCheck className="size-7" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-emerald-900">
                Appointment confirmed
              </h2>
              <p className="mt-1.5 text-sm text-emerald-800/80">
                {confirmed.serviceName} · {confirmed.department}
              </p>
            </div>
            <div className="grid w-full max-w-md gap-2 rounded-xl border border-emerald-300 bg-white p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Reference</span>
                <span className="font-mono font-bold">{confirmed.id}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">When</span>
                <span className="font-semibold">
                  {prettyDate(confirmed.date)}, {confirmed.time}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Where</span>
                <span className="text-right font-semibold">{confirmed.location}</span>
              </div>
            </div>
            <p className="text-xs text-emerald-800/70">
              A confirmation has been sent to {confirmed.contact}. Reschedule or
              cancel any time from your dashboard.
            </p>
          </div>
        </div>
      )}

      <div className="mt-10 grid gap-8 lg:grid-cols-5">
        {/* Booking form */}
        <section className="lg:col-span-3">
          <form
            onSubmit={handleBook}
            className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm"
          >
            <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
              <CalendarClock className="size-5 text-primary" />
              New appointment
            </h2>

            {/* Service picker */}
            <div className="mt-5">
              <Label>Service</Label>
              <Select value={serviceId} onValueChange={setServiceId}>
                <SelectTrigger className="mt-1.5 w-full">
                  <SelectValue placeholder="Which service are you visiting for?" />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  {SERVICES.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {service && (
                <p className="mt-2 rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                  Handled by {service.department} · typical visit takes 20–30
                  minutes
                </p>
              )}
            </div>

            {/* Date */}
            <div className="mt-4">
              <Label htmlFor="apt-date">Date</Label>
              <Input
                id="apt-date"
                type="date"
                value={date}
                min={todayISO()}
                max={maxISO()}
                onChange={(e) => {
                  setDate(e.target.value);
                  setTime("");
                }}
                className="mt-1.5"
              />
            </div>

            {/* Location */}
            <div className="mt-4">
              <Label>Service centre</Label>
              <Select value={location} onValueChange={(v) => { setLocation(v); setTime(""); }}>
                <SelectTrigger className="mt-1.5 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CENTRES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Time slots */}
            <div className="mt-4">
              <Label>Available slots</Label>
              <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-6">
                {TIME_SLOTS.map((t) => {
                  const taken = takenSlots.has(t);
                  const active = time === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      disabled={taken}
                      onClick={() => setTime(t)}
                      className={cn(
                        "rounded-lg border py-2 text-sm font-medium transition-all",
                        taken
                          ? "cursor-not-allowed border-border/50 bg-muted/40 text-muted-foreground/40 line-through"
                          : active
                            ? "border-primary bg-primary text-primary-foreground shadow-sm"
                            : "border-border bg-card hover:border-primary/40 hover:text-primary",
                      )}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Struck-through slots are already booked at this centre.
              </p>
            </div>

            {/* Contact + notes */}
            <div className="mt-4">
              <Label htmlFor="apt-contact">
                Email or phone <span className="text-destructive">*</span>
              </Label>
              <Input
                id="apt-contact"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="For the confirmation message"
                className="mt-1.5"
              />
            </div>
            <div className="mt-4">
              <Label htmlFor="apt-notes">Notes for the officer (optional)</Label>
              <Textarea
                id="apt-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. First-time application, documents ready"
                className="mt-1.5"
              />
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={submitting}
              className="mt-6 w-full gap-2 bg-gradient-to-r from-primary to-chart-2 shadow-sm"
            >
              {submitting ? "Reserving…" : "Confirm booking"}
            </Button>
          </form>
        </section>

        {/* Sidebar */}
        <aside className="flex flex-col gap-6 lg:col-span-2">
          {/* Track */}
          <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
              <ScanSearch className="size-5 text-primary" />
              Find a booking
            </h2>
            <form onSubmit={handleTrack} className="mt-4 flex gap-2">
              <Input
                value={trackRef}
                onChange={(e) => setTrackRef(e.target.value)}
                placeholder="e.g. CITY-482913"
                className="font-mono"
                aria-label="Booking reference"
              />
              <Button type="submit" className="shrink-0">
                Find
              </Button>
            </form>
            {tracked === "not-found" && (
              <p className="mt-3 rounded-lg border border-dashed border-destructive/40 bg-destructive/[0.04] p-3 text-center text-sm text-destructive">
                No appointment found with that reference.
              </p>
            )}
            {tracked && tracked !== "not-found" && (
              <div className="mt-4 rounded-xl border border-border/60 bg-muted/30 p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold">{tracked.id}</span>
                  <Badge
                    variant="secondary"
                    className={cn(
                      tracked.status === "cancelled" && "bg-destructive/10 text-destructive",
                      tracked.status === "completed" && "bg-emerald-100 text-emerald-700",
                    )}
                  >
                    {tracked.status}
                  </Badge>
                </div>
                <p className="mt-2 font-medium">{tracked.serviceName}</p>
                <p className="mt-1 flex items-center gap-1.5 text-muted-foreground">
                  <AlarmClock className="size-3.5" />
                  {prettyDate(tracked.date)}, {tracked.time}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-muted-foreground">
                  <MapPin className="size-3.5" />
                  {tracked.location}
                </p>
              </div>
            )}
          </div>

          {/* Upcoming */}
          <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
            <h2 className="text-lg font-bold tracking-tight">Upcoming visits</h2>
            {upcoming.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No upcoming appointments yet. Your confirmed bookings will
                appear here.
              </p>
            ) : (
              <ul className="mt-4 flex flex-col gap-2.5">
                {upcoming.map((b) => (
                  <li key={b.id}>
                    <button
                      onClick={() => {
                        setTrackRef(b.id);
                        setTracked(b);
                      }}
                      className="w-full rounded-xl border border-border/60 p-3 text-left transition-colors hover:border-primary/40 hover:bg-primary/[0.03]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold">
                          {b.serviceName}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] font-bold text-primary">
                          {b.id}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {prettyDate(b.date)} · {b.time} · {b.location}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
