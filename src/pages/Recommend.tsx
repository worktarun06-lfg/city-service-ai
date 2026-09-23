import { Button } from "@/components/ui/button";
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
import { getServiceById } from "@/data/services";
import { getRecommendations, ANALYSIS_STAGES, type Recommendation } from "@/lib/recommend";
import { DEFAULT_PREFS, KEYS, addSearch, readStorage } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { CountUp, MetaLabel } from "@/components/fx/Reveal";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  FileText,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { toast } from "sonner";

type Phase = "input" | "analyzing" | "results";

const USER_TYPES = ["Individual", "Business owner", "Student", "Senior citizen"];

/** Cinematic AI processing screen — pipeline visualization. */
function AnalyzingScreen({ stage }: { stage: number }) {
  // Map the 5 ANALYSIS_STAGES onto a compact conceptual pipeline
  const NODES = ["NATURAL LANGUAGE", "INTENT", "SERVICE MATCH", "DEPARTMENT", "DOCUMENTS", "NEXT STEP"];
  const progress = stage / Math.max(ANALYSIS_STAGES.length - 1, 1);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative overflow-hidden border border-white/[0.08] bg-[#0b0b12]/80"
    >
      {/* ambient glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 65% at 50% 50%, rgba(99,102,241,0.10), transparent 70%)",
        }}
      />
      <div className="relative flex flex-col items-center gap-10 px-6 py-16 sm:py-20">
        <MetaLabel status="ready">Processing · Interface animation</MetaLabel>

        <p className="text-center font-mono text-sm uppercase tracking-[0.35em] text-white/80 sm:text-base">
          {ANALYSIS_STAGES[stage] ?? "Complete"}
        </p>

        {/* Pipeline */}
        <div className="w-full max-w-xl">
          <div className="flex flex-col items-stretch gap-0">
            {NODES.map((node, i) => {
              const done = i / NODES.length < progress;
              const active =
                i === Math.floor(progress * NODES.length) && progress < 1;
              return (
                <div key={node}>
                  <motion.div
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: done || active ? 1 : 0.3, x: 0 }}
                    transition={{ duration: 0.4, delay: i * 0.05 }}
                    className={cn(
                      "flex items-center gap-4 px-2 py-2.5",
                      active && "text-white",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-6 shrink-0 place-items-center rounded-full border text-[10px]",
                        done
                          ? "border-[#6366f1] bg-[#6366f1]/20 text-[#a5b4fc]"
                          : active
                            ? "border-[#a5b4fc] text-[#a5b4fc]"
                            : "border-white/15 text-white/30",
                      )}
                    >
                      {done ? <CheckCircle2 className="size-3" /> : active ? "●" : ""}
                    </span>
                    <span
                      className={cn(
                        "font-mono text-[11px] tracking-[0.24em]",
                        done || active ? "text-white/85" : "text-white/30",
                      )}
                    >
                      {node}
                    </span>
                    {active && (
                      <motion.span
                        animate={{ opacity: [0.2, 1, 0.2] }}
                        transition={{ duration: 1.2, repeat: Infinity }}
                        className="ml-auto font-mono text-[9px] uppercase tracking-[0.2em] text-[#a5b4fc]"
                      >
                        Working
                      </motion.span>
                    )}
                  </motion.div>
                  {i < NODES.length - 1 && (
                    <div className="ml-[11px] h-4 w-px overflow-hidden bg-white/10">
                      <motion.div
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: done ? 1 : 0 }}
                        transition={{ duration: 0.35 }}
                        className="h-full w-px origin-top bg-[#6366f1]"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* connecting beam */}
          <div className="mt-6 h-px w-full overflow-hidden bg-white/[0.06]">
            <motion.div
              animate={{ x: ["-100%", "100%"] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
              className="h-full w-1/3 bg-gradient-to-r from-transparent via-[#6366f1] to-transparent"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/** Editorial horizontal recommendation panel. */
function ResultPanel({
  rec,
  rank,
  onApply,
}: {
  rec: Recommendation;
  rank: number;
  onApply: () => void;
}) {
  const { service, relevance, reason, matchedTerms } = rec;
  const navigate = useNavigateSafe();

  return (
    <motion.article
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: rank * 0.12, ease: [0.22, 1, 0.36, 1] }}
      className="group relative overflow-hidden border border-white/[0.08] bg-[#0b0b12]/70 transition-all duration-300 hover:border-[#6366f1]/50 hover:bg-[#6366f1]/[0.04] hover:shadow-[0_0_60px_rgba(99,102,241,0.12)]"
    >
      {/* hover glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(ellipse 40% 80% at 0% 50%, rgba(99,102,241,0.08), transparent 70%)",
        }}
      />
      <div className="relative grid gap-6 p-6 sm:p-8 lg:grid-cols-[auto_1fr_auto] lg:items-start lg:gap-10">
        {/* Rank */}
        <div className="flex items-start gap-6 lg:flex-col lg:gap-3">
          <span className="font-mono text-4xl font-bold text-white/15 transition-colors group-hover:text-[#6366f1]/60">
            {String(rank).padStart(2, "0")}
          </span>
          <span className="inline-flex items-center gap-1.5 border border-[#6366f1]/40 bg-[#6366f1]/10 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.2em] text-[#a5b4fc]">
            <Sparkles className="size-3" />
            AI Match
          </span>
        </div>

        {/* Core */}
        <div className="min-w-0">
          <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {service.name}
          </h3>
          <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
            {service.department}
          </p>
          <p className="mt-4 max-w-2xl text-sm font-light leading-relaxed text-white/60 sm:text-base">
            {service.description}
          </p>

          {/* Match bar */}
          <div className="mt-5 max-w-md">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/40">
                AI Match
              </span>
              <span className="font-mono text-sm font-bold text-[#a5b4fc]">
                {relevance}%
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${relevance}%` }}
                transition={{ duration: 1.2, delay: 0.4 + rank * 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="block h-full rounded-full bg-gradient-to-r from-[#6366f1] to-[#a5b4fc]"
              />
            </div>
          </div>

          {/* Why recommended */}
          <div className="mt-5 border-l-2 border-[#6366f1]/50 pl-4">
            <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/40">
              Why was this recommended?
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-white/70">{reason}</p>
            {matchedTerms.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {matchedTerms.map((t) => (
                  <span
                    key={t}
                    className="bg-[#6366f1]/15 px-2 py-0.5 font-mono text-[10px] text-[#a5b4fc]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Documents + meta */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.22em] text-white/40">
                <FileText className="size-3" />
                Documents ({service.documents.length})
              </p>
              <ul className="mt-2 flex flex-col gap-1">
                {service.documents.slice(0, 3).map((d) => (
                  <li key={d} className="flex items-start gap-1.5 text-xs text-white/60">
                    <CheckCircle2 className="mt-0.5 size-3 shrink-0 text-emerald-400/80" />
                    {d}
                  </li>
                ))}
                {service.documents.length > 3 && (
                  <li className="pl-[18px] text-xs text-white/35">
                    +{service.documents.length - 3} more
                  </li>
                )}
              </ul>
            </div>
            <div className="flex flex-col gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">
              <span>Process · {service.steps.length} steps</span>
              <span>Timeline · {service.processingTime}</span>
              <span>
                {service.availability === "both"
                  ? "Online & Offline"
                  : `${service.availability} only`}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 flex-row gap-3 lg:w-44 lg:flex-col">
          <Button
            onClick={() => {
              navigate(`/services/${service.id}`);
            }}
            className="group/btn h-11 flex-1 gap-2 rounded-[4px] bg-white font-mono text-[11px] uppercase tracking-[0.14em] text-[#050508] hover:bg-white/90 lg:w-full"
          >
            View service
            <ArrowUpRight className="size-3.5 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
          </Button>
          <Button
            onClick={onApply}
            variant="outline"
            className="h-11 flex-1 rounded-[4px] border-white/15 bg-transparent font-mono text-[11px] uppercase tracking-[0.14em] text-white hover:bg-white/5 hover:text-white lg:w-full"
          >
            Start application
          </Button>
        </div>
      </div>
    </motion.article>
  );
}

// tiny hook wrapper so ResultPanel can navigate
import { useNavigate } from "react-router";
function useNavigateSafe() {
  return useNavigate();
}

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
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto border border-white/12 bg-[#0b0b12] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <MetaLabel>Start application</MetaLabel>
            <h3 className="mt-1.5 text-xl font-bold tracking-tight">{svc.name}</h3>
          </div>
          <button
            aria-label="Close"
            onClick={onClose}
            className="rounded-[4px] p-1.5 text-white/45 transition-colors hover:bg-white/5 hover:text-white"
          >
            <X className="size-4" />
          </button>
        </div>

        <ol className="mt-5 flex flex-col gap-2.5">
          {svc.steps.map((s, i) => (
            <li
              key={s}
              className={cn(
                "flex items-start gap-3 border p-3 transition-colors",
                i === step
                  ? "border-[#6366f1]/50 bg-[#6366f1]/[0.06]"
                  : "border-white/[0.07]",
              )}
            >
              <span
                className={cn(
                  "grid size-6 shrink-0 place-items-center rounded-full font-mono text-[10px] font-bold",
                  i < step
                    ? "bg-[#6366f1] text-white"
                    : i === step
                      ? "bg-[#6366f1]/15 text-[#a5b4fc]"
                      : "bg-white/[0.06] text-white/35",
                )}
              >
                {i < step ? <CheckCircle2 className="size-3" /> : i + 1}
              </span>
              <span className="text-sm leading-relaxed text-white/80">{s}</span>
            </li>
          ))}
        </ol>

        <div className="mt-5 border border-white/[0.08] bg-white/[0.02] p-3.5">
          <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.22em] text-white/40">
            <FileText className="size-3" /> Keep ready
          </p>
          <ul className="mt-2 grid gap-1">
            {svc.documents.map((d) => (
              <li key={d} className="flex items-start gap-1.5 text-sm text-white/70">
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-400/80" />
                {d}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-5 flex gap-2">
          <Button
            variant="outline"
            className="flex-1 border-white/15 bg-transparent text-white hover:bg-white/5 hover:text-white"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
          >
            Previous
          </Button>
          <Button
            className="flex-1 bg-[#6366f1] hover:bg-[#6366f1]/90"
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
    <div className="mx-auto w-full max-w-[1200px] px-5 pb-20 pt-28 sm:px-8">
      {/* Header */}
      <div className="max-w-3xl">
        <MetaLabel status="ready">AI Service Finder</MetaLabel>
        <h1 className="mt-4 text-[clamp(2.2rem,5vw,4rem)] font-bold leading-[1.02] tracking-[-0.02em]">
          TELL US
          <br />
          <span className="bg-gradient-to-r from-[#818cf8] to-[#c4b5fd] bg-clip-text text-transparent">
            WHAT YOU NEED.
          </span>
        </h1>
        <p className="mt-4 max-w-xl text-base font-light leading-relaxed text-white/50 sm:text-lg">
          Describe your situation in your own words. CityAssist AI matches it to
          the right service, department, documents, and next steps.
        </p>
      </div>

      {/* Input */}
      <div className="mt-10 border border-white/[0.08] bg-[#0b0b12]/70 p-1.5 transition-all focus-within:border-[#6366f1]/40 focus-within:shadow-[0_0_50px_rgba(99,102,241,0.12)]">
        <div className="border-b border-white/[0.06] px-5 py-3">
          <MetaLabel status="online">Input · Citizen request</MetaLabel>
        </div>
        <div className="p-5">
          <Textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            rows={4}
            placeholder="I moved to a new house and need to update my address on my government documents…"
            className={cn(
              "resize-none border-none bg-transparent text-base leading-relaxed text-white placeholder:text-white/30 focus-visible:ring-0",
              error && "text-red-300",
            )}
            aria-invalid={Boolean(error)}
            data-cursor="ask"
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) runSearch(query);
            }}
          />
          {error && (
            <p className="mt-2 flex items-center gap-1.5 text-sm text-red-400">
              <AlertCircle className="size-4" /> {error}
            </p>
          )}

          {/* Optional fields */}
          <div className="mt-5 grid gap-4 border-t border-white/[0.06] pt-5 sm:grid-cols-3">
            <div>
              <Label htmlFor="rec-city" className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
                City / Location
              </Label>
              <Input
                id="rec-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Pune"
                className="mt-2 border-white/10 bg-white/[0.03] text-white placeholder:text-white/25 focus-visible:border-[#6366f1]/50"
              />
            </div>
            <div>
              <Label className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
                Preferred language
              </Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="mt-2 border-white/10 bg-white/[0.03] text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-white/10 bg-[#0b0b12] text-white">
                  {["English", "हिन्दी", "मराठी", "தமிழ்", "తెలుగు", "বাংলা"].map((l) => (
                    <SelectItem key={l} value={l} className="focus:bg-[#6366f1]/20">
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
                User type
              </Label>
              <Select value={userType} onValueChange={setUserType}>
                <SelectTrigger className="mt-2 border-white/10 bg-white/[0.03] text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-white/10 bg-[#0b0b12] text-white">
                  {USER_TYPES.map((t) => (
                    <SelectItem key={t} value={t} className="focus:bg-[#6366f1]/20">
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Button
              size="lg"
              disabled={phase === "analyzing"}
              onClick={() => runSearch(query)}
              className="group h-13 gap-3 rounded-[4px] bg-[#6366f1] px-7 font-mono text-xs uppercase tracking-[0.16em] shadow-[0_0_32px_rgba(99,102,241,0.35)] hover:bg-[#6366f1]/90"
            >
              <Sparkles className="size-4" />
              Get recommendations
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Button>
            {phase === "results" && (
              <Button
                variant="ghost"
                onClick={() => setPhase("input")}
                className="gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-white/55 hover:text-white"
              >
                <RotateCcw className="size-3.5" />
                Ask something else
              </Button>
            )}
            <span className="font-mono text-[10px] text-white/25">
              Tip: ⌘/Ctrl + Enter to submit
            </span>
          </div>
        </div>
      </div>

      {/* Analysis */}
      {phase === "analyzing" && (
        <div ref={resultsRef} className="mt-10">
          <AnalyzingScreen stage={stageIndex} />
        </div>
      )}

      {/* Results */}
      {phase === "results" && results.length > 0 && (
        <div ref={resultsRef} className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <MetaLabel>Output · Ranked matches</MetaLabel>
              <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                <CountUp value={results.length} />
                {results.length === 1 ? " SERVICE" : " SERVICES"} FOUND
              </h2>
              <p className="mt-1.5 max-w-xl text-sm font-light text-white/45">
                Top matches for “{query.trim()}”{city ? ` · ${city}` : ""}
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => setPhase("input")}
              className="gap-2 rounded-[4px] border-white/15 bg-transparent font-mono text-[11px] uppercase tracking-[0.14em] text-white hover:bg-white/5 hover:text-white"
            >
              <RotateCcw className="size-3.5" />
              New search
            </Button>
          </div>

          <div className="mt-8 flex flex-col gap-4">
            {results.map((rec, i) => (
              <ResultPanel
                key={rec.service.id}
                rec={rec}
                rank={i + 1}
                onApply={() => setAppliedServiceId(rec.service.id)}
              />
            ))}
          </div>

          <div className="mt-8 border border-white/[0.07] bg-white/[0.02] p-5 text-center">
            <p className="text-sm font-light text-white/45">
              Not what you need?{" "}
              <a href="/services" className="text-[#a5b4fc] underline-offset-4 hover:underline">
                Browse all services
              </a>{" "}
              or{" "}
              <a href="/grievances" className="text-[#a5b4fc] underline-offset-4 hover:underline">
                report an issue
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
