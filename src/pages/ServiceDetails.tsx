import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { getServiceById } from "@/data/services";
import {
  KEYS,
  addReview,
  isServiceSaved,
  toggleSavedService,
  useLocalStorage,
  type Review,
} from "@/lib/storage";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import {
  ArrowLeft,
  BookMarked,
  Bot,
  Building2,
  CalendarClock,
  CheckCircle2,
  CircleDollarSign,
  Clock,
  FileText,
  Globe,
  ListOrdered,
  MapPin,
  MessageSquarePlus,
  Sparkles,
  Star,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { toast } from "sonner";

function timeAgo(at: number): string {
  const mins = Math.floor((Date.now() - at) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(at).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export default function ServiceDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const service = id ? getServiceById(id) : undefined;
  const [saved, setSaved] = useState(() => (id ? isServiceSaved(id) : false));
  const [reviews] = useLocalStorage<Review[]>(KEYS.reviews, []);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");

  if (!service) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 py-24 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <SearchXIcon />
        </span>
        <h1 className="mt-4 text-2xl font-bold">Service not found</h1>
        <p className="mt-2 text-muted-foreground">
          The service you're looking for doesn't exist or was removed.
        </p>
        <Button className="mt-6" onClick={() => navigate("/services")}>
          Browse all services
        </Button>
      </div>
    );
  }

  const handleSave = () => {
    const nowSaved = toggleSavedService(service.id, service.name);
    setSaved(nowSaved);
    toast[nowSaved ? "success" : "info"](
      nowSaved ? "Service saved" : "Removed from saved",
      { description: service.name },
    );
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      {/* Breadcrumb / back */}
      <Link
        to="/services"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        All services
      </Link>

      {/* Header card */}
      <div className="mt-4 overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
        <div className="relative border-b border-border/60 bg-gradient-to-r from-primary/[0.07] via-chart-2/[0.07] to-transparent p-6 sm:p-8">
          <div className="flex flex-wrap items-start gap-4">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-chart-2 text-white shadow-md">
              <service.icon className="size-7" />
            </span>
            <div className="min-w-0 flex-1">
              <Badge variant="secondary" className="gap-1">
                {service.category}
              </Badge>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {service.name}
              </h1>
              <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                <Building2 className="size-4 shrink-0" />
                {service.department}
              </p>
            </div>
          </div>

          <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-foreground/85">
            {service.description}
          </p>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <Button
              size="lg"
              className="gap-2 bg-gradient-to-r from-primary to-chart-2"
              onClick={() => navigate(`/recommend?apply=${service.id}`)}
            >
              <Sparkles className="size-4" />
              Start Application
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="gap-2"
              onClick={() => navigate(`/appointments?service=${service.id}`)}
            >
              <CalendarClock className="size-4" />
              Book Appointment
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="gap-2"
              onClick={() => navigate(`/checkout?service=${service.id}`)}
            >
              <CircleDollarSign className="size-4" />
              Pay Fee
            </Button>
            <Button size="lg" variant="outline" className="gap-2" onClick={handleSave}>
              <BookMarked className={cn("size-4", saved && "fill-primary text-primary")} />
              {saved ? "Saved" : "Save"}
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="gap-2"
              onClick={() => navigate("/recommend")}
            >
              <Bot className="size-4" />
              Ask AI
            </Button>
          </div>
        </div>

        {/* Quick facts strip */}
        <div className="grid grid-cols-2 divide-border/60 border-border/60 sm:grid-cols-4 sm:divide-x">
          <Fact icon={Clock} label="Processing time" value={service.processingTime} />
          <Fact icon={CircleDollarSign} label="Fees" value={service.fees} />
          <Fact
            icon={Globe}
            label="Availability"
            value={
              service.availability === "both"
                ? "Online & Offline"
                : `${service.availability} only`
            }
          />
          <Fact icon={ListOrdered} label="Steps" value={`${service.steps.length} total`} />
        </div>
      </div>

      {/* Main content */}
      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        {/* Documents */}
        <Card className="border-border/70 shadow-sm lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="size-4.5 text-primary" />
              Required Documents
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2.5">
              {service.documents.map((doc) => (
                <li key={doc} className="flex items-start gap-2.5 text-sm leading-relaxed">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                  {doc}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Process */}
        <Card className="border-border/70 shadow-sm lg:col-span-3">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <ListOrdered className="size-4.5 text-primary" />
              Application Process
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="flex flex-col gap-3">
              {service.steps.map((step, i) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {i + 1}
                  </span>
                  <span className="text-sm leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>

      {/* Important info */}
      <Card className="mt-6 border-border/70 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Important Information</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <InfoRow icon={CheckCircle2} label="Eligibility" value={service.eligibility} />
          <InfoRow icon={Clock} label="Processing time" value={service.processingTime} />
          <InfoRow icon={CircleDollarSign} label="Fees" value={service.fees} />
          <InfoRow
            icon={Globe}
            label="Availability"
            value={
              service.availability === "both"
                ? "Both online and at service centres"
                : service.availability === "online"
                  ? "Online only, via the city portal"
                  : "Offline only, at the department office"
            }
          />
        </CardContent>
      </Card>

      {/* Where to go */}
      <div className="mt-6 rounded-2xl border border-primary/20 bg-primary/[0.04] p-5">
        <p className="flex items-start gap-2.5 text-sm leading-relaxed">
          <MapPin className="mt-0.5 size-4.5 shrink-0 text-primary" />
          <span>
            <span className="font-semibold text-primary">Where to apply:</span>{" "}
            {service.department}. Online applications are processed through the
            city portal; in-person visits can be booked from the Appointments
            page at any citizen facilitation centre.
          </span>
        </p>
      </div>

      {/* Reviews */}
      <Card className="mt-6 border-border/70 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Star className="size-4.5 text-primary" />
            Customer reviews
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Write a review */}
          <div className="rounded-xl border border-border/60 bg-muted/30 p-4">
            <p className="text-sm font-medium">Share your experience</p>
            <div className="mt-2.5 flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-label={`${n} star${n > 1 ? "s" : ""}`}
                  onClick={() => setRating(n)}
                  className="rounded p-0.5 transition-transform hover:scale-110"
                >
                  <Star
                    className={cn(
                      "size-5",
                      n <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30",
                    )}
                  />
                </button>
              ))}
            </div>
            <Textarea
              rows={2}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="How did it go? What should others know before they apply?"
              className="mt-2.5"
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                {reviewText.trim().length < 10
                  ? "At least 10 characters."
                  : "Thanks — ready to post."}
              </p>
              <Button
                size="sm"
                className="gap-1.5"
                onClick={() => {
                  if (reviewText.trim().length < 10) {
                    toast.error("Please write at least 10 characters.");
                    return;
                  }
                  addReview({
                    serviceId: service.id,
                    author: user?.name || user?.email || "Anonymous customer",
                    rating,
                    text: reviewText.trim(),
                  });
                  setReviewText("");
                  setRating(5);
                  toast.success("Review posted");
                }}
              >
                <MessageSquarePlus className="size-4" />
                Post review
              </Button>
            </div>
          </div>

          {/* Review list */}
          {(() => {
            const serviceReviews = reviews.filter((r) => r.serviceId === service.id);
            const avg =
              serviceReviews.length > 0
                ? serviceReviews.reduce((sum, r) => sum + r.rating, 0) / serviceReviews.length
                : 0;
            return serviceReviews.length === 0 ? (
              <p className="mt-4 text-center text-sm text-muted-foreground">
                No reviews for this service yet — be the first to share your
                experience.
              </p>
            ) : (
              <>
                <div className="mt-4 flex items-center gap-3">
                  <span className="text-2xl font-extrabold">{avg.toFixed(1)}</span>
                  <div>
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={cn(
                            "size-4",
                            n <= Math.round(avg)
                              ? "fill-amber-400 text-amber-400"
                              : "text-muted-foreground/30",
                          )}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {serviceReviews.length} review{serviceReviews.length > 1 ? "s" : ""}
                    </p>
                  </div>
                </div>
                <ul className="mt-4 flex flex-col gap-3">
                  {serviceReviews.map((r) => (
                    <li
                      key={r.id}
                      className="rounded-xl border border-border/60 p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2">
                          <span className="flex">
                            {[1, 2, 3, 4, 5].map((n) => (
                              <Star
                                key={n}
                                className={cn(
                                  "size-3.5",
                                  n <= r.rating
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-muted-foreground/30",
                                )}
                              />
                            ))}
                          </span>
                          <span className="text-sm font-semibold">{r.author}</span>
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {timeAgo(r.createdAt)}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-foreground/85">
                        {r.text}
                      </p>
                    </li>
                  ))}
                </ul>
              </>
            );
          })()}
        </CardContent>
      </Card>

      <Separator className="my-8" />
      <p className="text-center text-xs text-muted-foreground">
        Details are illustrative sample data for this demo platform.
      </p>
    </div>
  );
}

function Fact({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="p-4 text-center sm:text-left">
      <p className="flex items-center justify-center gap-1.5 text-xs font-medium text-muted-foreground sm:justify-start">
        <Icon className="size-3.5 text-primary" />
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold leading-snug">{value}</p>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border/60 bg-muted/30 p-3.5">
      <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="mt-0.5 text-sm leading-relaxed">{value}</p>
      </div>
    </div>
  );
}

function SearchXIcon() {
  return <span className="text-2xl font-bold">404</span>;
}


