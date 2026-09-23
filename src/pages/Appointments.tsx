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
import { MetaLabel } from "@/components/fx/Reveal";
import { cn } from "@/lib/utils";
import {
  AlarmClock,
  BadgeCheck,
  CalendarClock,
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
    <div className="mx-auto w-full max-w-5xl px-5 pb-20 pt-24 sm:px-8">
      {/* Header */}
      <div className="mx-auto max-w-2xl text-center">
        <MetaLabel>Scheduling · Service centres</MetaLabel>
        <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
          Book an office visit
        </h1>
        <p className="mt-3 font-light text-white/50">
          Reserve a time slot at a citizen service centre so you never wait in a
          queue. Bring the documents listed on the service page.
        </p>
      </div>

      {/* Confirmation */}
      {confirmed && (
        <div className="mt-8 overflow-hidden border border-[#6366f1]/40 bg-[#6366f1]/[0.06]">
          <div className="flex flex-col items-center gap-3 p-6 text-center sm:p-8">
            <span className="grid size-14 place-items-center rounded-full bg-[#6366f1]/15 text-[#a5b4fc]">
              <BadgeCheck className="size-7" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-white">Appointment confirmed</h2>
              <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/50">
                {confirmed.serviceName} · {confirmed.department}
              </p>
            </div>
            <div className="grid w-full max-w-md gap-2 border border-white/12 bg-[#0b0b12]/80 p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-white/45">Reference</span>
                <span className="font-mono font-bold text-white">{confirmed.id}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/45">When</span>
                <span className="font-semibold text-white">
                  {prettyDate(confirmed.date)}, {confirmed.time}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-white/45">Where</span>
                <span className="text-right font-semibold text-white">{confirmed.location}</span>
              </div>
            </div>
            <p className="text-xs text-white/40">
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
            className="border border-white/[0.08] bg-[#0b0b12]/70 p-6"
          >
            <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
              <CalendarClock className="size-5 text-[#a5b4fc]" />
              New appointment
            </h2>

            {/* Service picker */}
            <div className="mt-5">
              <Label>Service</Label>
              <Select value={serviceId} onValueChange={setServiceId}>
                <SelectTrigger className="mt-1.5 w-full border-white/10 bg-white/[0.03] text-white">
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
                <p className="mt-2 bg-white/[0.03] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white/45">
                  Handled by {service.department} · typical visit takes 20–30 minutes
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
                className="mt-1.5 border-white/10 bg-white/[0.03] text-white placeholder:text-white/25"
              />
            </div>

            {/* Location */}
            <div className="mt-4">
              <Label>Service centre</Label>
              <Select value={location} onValueChange={(v) => { setLocation(v); setTime(""); }}>
                <SelectTrigger className="mt-1.5 w-full border-white/10 bg-white/[0.03] text-white">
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
                        "border py-2 text-sm font-medium transition-all",
                        taken
                          ? "cursor-not-allowed border-white/[0.06] bg-white/[0.02] text-white/25 line-through"
                          : active
                            ? "border-[#6366f1] bg-[#6366f1] text-white shadow-[0_0_16px_rgba(99,102,241,0.4)]"
                            : "border-white/12 bg-white/[0.03] text-white/70 hover:border-[#6366f1]/50 hover:text-white",
                      )}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-xs text-white/35">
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
                className="mt-1.5 border-white/10 bg-white/[0.03] text-white placeholder:text-white/25"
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
                className="mt-1.5 border-white/10 bg-white/[0.03] text-white placeholder:text-white/25"
              />
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={submitting}
              className="mt-6 h-12 w-full gap-2 rounded-[4px] bg-[#6366f1] font-mono text-xs uppercase tracking-[0.16em] shadow-[0_0_28px_rgba(99,102,241,0.35)] hover:bg-[#6366f1]/90"
            >
              {submitting ? "Reserving…" : "Confirm booking"}
            </Button>
          </form>
        </section>

        {/* Sidebar */}
        <aside className="flex flex-col gap-6 lg:col-span-2">
          {/* Track */}
          <div className="border border-white/[0.08] bg-[#0b0b12]/70 p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
              <ScanSearch className="size-5 text-[#a5b4fc]" />
              Find a booking
            </h2>
            <form onSubmit={handleTrack} className="mt-4 flex gap-2">
              <Input
                value={trackRef}
                onChange={(e) => setTrackRef(e.target.value)}
                placeholder="e.g. CITY-482913"
                className="h-11 border-white/10 bg-white/[0.03] font-mono text-white placeholder:text-white/25"
                aria-label="Booking reference"
              />
              <Button type="submit" className="shrink-0">
                Find
              </Button>
            </form>
            {tracked === "not-found" && (
              <p className="mt-3 border border-dashed border-red-400/30 bg-red-400/[0.04] p-3 text-center text-sm text-red-300">
                No appointment found with that reference.
              </p>
            )}
            {tracked && tracked !== "not-found" && (
              <div className="mt-4 border border-white/[0.08] bg-white/[0.02] p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-white">{tracked.id}</span>
                  <Badge
                    variant="secondary"
                    className={cn(
                      tracked.status === "cancelled" && "bg-red-400/10 text-red-300",
                      tracked.status === "completed" && "bg-[#6366f1]/15 text-[#a5b4fc]",
                    )}
                  >
                    {tracked.status}
                  </Badge>
                </div>
                <p className="mt-2 font-medium text-white/90">{tracked.serviceName}</p>
                <p className="mt-1 flex items-center gap-1.5 text-white/45">
                  <AlarmClock className="size-3.5" />
                  {prettyDate(tracked.date)}, {tracked.time}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-white/45">
                  <MapPin className="size-3.5" />
                  {tracked.location}
                </p>
              </div>
            )}
          </div>

          {/* Upcoming */}
          <div className="border border-white/[0.08] bg-[#0b0b12]/70 p-6">
            <h2 className="text-lg font-bold tracking-tight">Upcoming visits</h2>
            {upcoming.length === 0 ? (
              <p className="mt-3 text-sm font-light text-white/45">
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
                      className="w-full border border-white/[0.07] p-3 text-left transition-colors hover:border-[#6366f1]/50 hover:bg-[#6366f1]/[0.04]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-white/90">
                          {b.serviceName}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] font-bold text-[#a5b4fc]">
                          {b.id}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-white/40">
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
