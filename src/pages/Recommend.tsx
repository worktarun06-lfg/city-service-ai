import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { RecommendationCard } from "@/components/services/RecommendationCard";
import { getServiceById } from "@/data/services";
import { getRecommendations, ANALYSIS_STAGES, type Recommendation } from "@/lib/recommend";
import { DEFAULT_PREFS, KEYS, addSearch, readStorage } from "@/lib/storage";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileText,
  ListChecks,
  Loader2,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type Phase = "input" | "analyzing" | "results";

const USER_TYPES = ["Citizen", "Business owner", "Student", "Senior citizen"];

function ApplyModal({
  serviceId,
  onClose,
}: {
  serviceId: string;
  onClose: () => void;
}) {
  const svc = getServiceById(serviceId);
  const [step, setStep] = useState(0);

  if (!svc) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border/70 bg-card p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Start application
            </p>
            <h3 className="mt-1 text-lg font-semibold">{svc.name}</h3>
          </div>
          <button
            aria-label="Close"
            onClick={onClose}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-accent"
          >
            <X className="size-4" />
          </button>
        </div>

        <ol className="mt-5 flex flex-col gap-3">
          {svc.steps.map((s, i) => (
            <li
              key={s}
              className={cn(
                "flex items-start gap-3 rounded-xl border p-3 transition-colors",
                i === step
                  ? "border-primary/40 bg-primary/[0.05]"
                  : "border-border/60",
              )}
            >
              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                  i < step
                    ? "bg-primary text-white"
                    : i === step
                      ? "bg-primary/15 text-primary"
                      : "bg-muted text-muted-foreground",
                )}
              >
                {i < step ? <CheckCircle2 className="size-3.5" /> : i + 1}
              </span>
              <span className="text-sm leading-relaxed">{s}</span>
            </li>
          ))}
        </ol>

        <div className="mt-5 rounded-xl border border-border/60 bg-muted/40 p-3.5">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <FileText className="size-3.5" /> Keep ready
          </p>
          <ul className="mt-2 grid gap-1">
            {svc.documents.map((d) => (
              <li key={d} className="flex items-start gap-1.5 text-sm">
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                {d}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-5 flex gap-2">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
          >
            Previous
          </Button>
          <Button
            className="flex-1 bg-gradient-to-r from-primary to-chart-2"
            onClick={() => {
              if (step < svc.steps.length - 1) {
                setStep((s) => s + 1);
              } else {
                toast.success("Application submitted", {
                  description:
                    "This is a demo — in production the application would be filed with the department.",
                });
                onClose();
              }
            }}
          >
            {step < svc.steps.length - 1 ? "Next step" : "Submit application"}
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function Recommend() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [phase, setPhase] = useState<Phase>("input");
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [city, setCity] = useState(() => readStorage(KEYS.prefs, DEFAULT_PREFS).city);
  const [language, setLanguage] = useState(() => readStorage(KEYS.prefs, DEFAULT_PREFS).language);
  const [userType, setUserType] = useState(USER_TYPES[0]);
  const [results, setResults] = useState<Recommendation[]>([]);
  const [appliedServiceId, setAppliedServiceId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stageIndex, setStageIndex] = useState(0);
  const resultsRef = useRef<HTMLDivElement>(null);

  const applyParam = searchParams.get("apply");

  useEffect(() => {
    if (applyParam) {
      setAppliedServiceId(applyParam);
      setSearchParams({}, { replace: true });
    }
  }, [applyParam, setSearchParams]);

  // Auto-run if navigated with ?q=
  const ranFor = useRef<string | null>(null);
  useEffect(() => {
    const q = searchParams.get("q");
    if (q && ranFor.current !== q) {
      ranFor.current = q;
      setQuery(q);
      runSearch(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    if (phase !== "analyzing") return;
    setStageIndex(0);
    const iv = setInterval(() => {
      setStageIndex((i) => Math.min(i + 1, ANALYSIS_STAGES.length - 1));
    }, 700);
    return () => clearInterval(iv);
  }, [phase]);

  function runSearch(q: string) {
    if (!q.trim()) {
      setError("Please describe what you need help with.");
      toast.error("Please describe what you need help with.");
      return;
    }
    if (q.trim().length < 8) {
      setError("Add a little more detail so the AI can match your request accurately.");
      toast.error("Add a little more detail (at least 8 characters).");
      return;
    }
    setError(null);
    setPhase("analyzing");
    setResults([]);
    const delay = ANALYSIS_STAGES.length * 700 + 400;
    setTimeout(() => {
      const recs = getRecommendations(q, { city, userType });
      if (recs.length === 0) {
        setError("No services matched. Try rephrasing, or lodge a general grievance instead.");
        setPhase("input");
        return;
      }
      addSearch(q, recs[0].service.id);
      setResults(recs);
      setPhase("results");
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }, delay);
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      {/* Heading */}
      <div className="mx-auto max-w-2xl text-center">
        <Badge variant="outline" className="gap-1.5 border-primary/25 bg-primary/5 text-primary">
          <Sparkles className="size-3.5" />
          AI Service Finder
        </Badge>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Tell us what you need
        </h1>
        <p className="mt-3 text-muted-foreground">
          Describe your problem in your own words. CityAssist AI matches it to
          the right service, department, documents, and next steps.
        </p>
      </div>

      {/* Input card */}
      <Card className="mt-8 border-border/70 shadow-lg shadow-primary/[0.04]">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Search className="size-5 text-primary" />
            Describe your situation
          </CardTitle>
          <CardDescription>
            Example: “I moved to a new house and need to update my address on my
            government documents.”
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            rows={4}
            placeholder="I need to renew my driving licence next month and I'm not sure which documents are required…"
            className={cn(
              "text-base leading-relaxed",
              error && "border-destructive focus-visible:ring-destructive/30",
            )}
            aria-invalid={Boolean(error)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) runSearch(query);
            }}
          />
          {error && (
            <p className="mt-2 flex items-center gap-1.5 text-sm text-destructive">
              <AlertCircle className="size-4" /> {error}
            </p>
          )}

          {/* Optional fields */}
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="rec-city" className="text-xs font-medium text-muted-foreground">
                City / Location (optional)
              </Label>
              <Input
                id="rec-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Pune"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label className="text-xs font-medium text-muted-foreground">
                Preferred language
              </Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["English", "हिन्दी", "मराठी", "தமிழ்", "తెలుగు", "বাংলা"].map((l) => (
                    <SelectItem key={l} value={l}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-medium text-muted-foreground">
                User type
              </Label>
              <Select value={userType} onValueChange={setUserType}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {USER_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button
              size="lg"
              disabled={phase === "analyzing"}
              onClick={() => runSearch(query)}
              className="gap-2 bg-gradient-to-r from-primary to-chart-2 shadow-sm"
            >
              {phase === "analyzing" ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Analyzing…
                </>
              ) : (
                <>
                  <Sparkles className="size-4" />
                  Get Recommendations
                </>
              )}
            </Button>
            {phase === "results" && (
              <Button variant="ghost" size="lg" onClick={() => setPhase("input")}>
                <RotateCcw className="size-4" />
                Ask something else
              </Button>
            )}
            <span className="text-xs text-muted-foreground">
              Tip: press ⌘/Ctrl + Enter to submit
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Analysis animation */}
      {phase === "analyzing" && (
        <div ref={resultsRef} className="mt-8">
          <Card className="border-primary/20 bg-gradient-to-br from-primary/[0.04] to-chart-2/[0.04]">
            <CardContent className="flex flex-col items-center gap-5 py-10">
              <div className="relative flex size-16 items-center justify-center">
                <span className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
                <span className="relative flex size-14 items-center justify-center rounded-full bg-gradient-to-br from-primary to-chart-2 text-white">
                  <Sparkles className="size-6" />
                </span>
              </div>
              <div className="w-full max-w-md flex flex-col gap-2.5">
                {ANALYSIS_STAGES.map((stage, i) => {
                  const done = i < stageIndex;
                  const active = i === stageIndex;
                  return (
                    <div
                      key={stage}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm transition-all",
                        done && "border-emerald-200 bg-emerald-50 text-emerald-800",
                        active && "border-primary/40 bg-primary/[0.06] font-medium",
                        !done && !active && "border-border/60 text-muted-foreground/70",
                      )}
                    >
                      {done ? (
                        <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                      ) : active ? (
                        <Loader2 className="size-4 shrink-0 animate-spin text-primary" />
                      ) : (
                        <span className="size-4 shrink-0 rounded-full border-2 border-border" />
                      )}
                      {stage}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Results */}
      {phase === "results" && results.length > 0 && (
        <div ref={resultsRef} className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold tracking-tight">
                Recommended services
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Top {results.length} matches for “{query.trim()}”
                {city ? ` · ${city}` : ""}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setPhase("input")}>
              <RotateCcw className="size-4" />
              New search
            </Button>
          </div>

          <div className="mt-5 flex flex-col gap-5">
            {results.map((rec, i) => (
              <RecommendationCard key={rec.service.id} rec={rec} rank={i + 1} />
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-border/60 bg-muted/40 p-5 text-center">
            <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <ListChecks className="size-4 text-primary" />
              Not what you need? Try the chat assistant, browse{" "}
              <a href="/services" className="font-medium text-primary underline underline-offset-2">
                all services
              </a>
              , or{" "}
              <a href="/grievances" className="font-medium text-primary underline underline-offset-2">
                file a grievance
              </a>
              .
            </p>
          </div>
        </div>
      )}

      {appliedServiceId && (
        <ApplyModal serviceId={appliedServiceId} onClose={() => setAppliedServiceId(null)} />
      )}
    </div>
  );
}
