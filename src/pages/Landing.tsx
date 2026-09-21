import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ServiceCard } from "@/components/services/ServiceCard";
import { getPopularServices } from "@/data/services";
import {
  ArrowRight,
  Bot,
  FileCheck,
  Landmark,
  LifeBuoy,
  MessageSquareText,
  Search,
  Sparkles,
  UserRound,
  Workflow,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { motion } from "framer-motion";

const EXAMPLE_QUERIES = [
  "I want to apply for a birth certificate",
  "My street lights are not working",
  "How can I pay my property tax?",
  "I want to report garbage collection problems",
];

const FEATURES = [
  {
    icon: Sparkles,
    title: "AI-Powered Recommendations",
    description:
      "Describe your need in plain language — CITYServ matches it to the right service and office in seconds.",
  },
  {
    icon: UserRound,
    title: "Personalized Assistance",
    description:
      "Results adapt to your city, language, and history so repeat tasks like tax payments stay one tap away.",
  },
  {
    icon: FileCheck,
    title: "Document Guidance",
    description:
      "Know exactly which documents to carry before you leave home — no repeat office visits.",
  },
  {
    icon: LifeBuoy,
    title: "Issue Reporting",
    description:
      "Something not working? File it, pay related fees, and follow the fix with a live status timeline.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: MessageSquareText,
    title: "Describe your need",
    text: "Type what you need help with — 'renew my driving licence' or 'street light is broken'.",
  },
  {
    step: "02",
    icon: Sparkles,
    title: "AI matches services",
    text: "The recommendation engine maps your words to services, departments, and required documents.",
  },
  {
    step: "03",
    icon: Workflow,
    title: "Act with confidence",
    text: "Follow the step-by-step process, start the application, or file a grievance and track it live.",
  },
];

export default function Landing() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const goRecommend = (q?: string) => {
    const target = q ?? query;
    navigate(target.trim() ? `/recommend?q=${encodeURIComponent(target.trim())}` : "/recommend");
  };

  return (
    <div className="flex flex-col">
      {/* ============================ HERO ============================ */}
      <section className="relative overflow-hidden">
        <div className="grid-bg absolute inset-0" aria-hidden />
        <div
          aria-hidden
          className="absolute -top-32 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-gradient-to-r from-primary/15 via-chart-2/15 to-primary/15 blur-3xl"
        />
        <div className="relative mx-auto w-full max-w-7xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20">
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <Badge variant="outline" className="gap-1.5 border-primary/25 bg-primary/5 px-3 py-1 text-primary">
              <Landmark className="size-3.5" />
              Government services, made simple
            </Badge>
            <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Choose the Right Government Service,{" "}
              <span className="bg-gradient-to-r from-primary to-chart-2 bg-clip-text text-transparent">
                Faster.
              </span>
            </h1>
            <p className="mt-5 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
              Describe what you need in your own words. CITYServ identifies the
              right service, the office that handles it, the documents to
              bring, and every step from application to completion.
            </p>
          </div>

          {/* Hero search card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.5 }}
            className="mx-auto mt-9 w-full max-w-2xl"
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                goRecommend();
              }}
              className="rounded-2xl border border-border/70 bg-card p-2 shadow-xl shadow-primary/[0.07]"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="What do you need help with? e.g. “I need to renew my driving licence…”"
                    className="h-12 border-0 bg-transparent pl-11 text-base shadow-none focus-visible:ring-0"
                    aria-label="Describe what you need"
                  />
                </div>
                <Button
                  type="submit"
                  size="lg"
                  className="h-12 gap-2 bg-gradient-to-r from-primary to-chart-2 px-6 shadow-sm"
                >
                  <Sparkles className="size-4" />
                  Ask CITYServ
                </Button>
              </div>
            </form>

            <div className="mt-4 flex flex-col items-center gap-3">
              <div className="flex flex-wrap justify-center gap-2">
                {EXAMPLE_QUERIES.map((q) => (
                  <button
                    key={q}
                    onClick={() => goRecommend(q)}
                    className="rounded-full border border-border/80 bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-all hover:border-primary/40 hover:text-primary"
                  >
                    “{q}”
                  </button>
                ))}
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5 text-primary"
                onClick={() => navigate("/services")}
              >
                Browse Services
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </motion.div>

          {/* Mini stats strip */}
          <div className="mx-auto mt-12 grid w-full max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { value: "30+", label: "City services" },
              { value: "12", label: "Departments" },
              { value: "< 3s", label: "AI matching" },
              { value: "24×7", label: "Always available" },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-xl border border-border/60 bg-card/70 px-4 py-3 text-center backdrop-blur-sm"
              >
                <p className="text-xl font-bold tracking-tight text-primary">{s.value}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ======================== TRUST CARDS ======================== */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Serious about service, built for you
          </h2>            <p className="mt-3 text-muted-foreground">
              Certificates, taxes, utilities, appointments — one concierge for
              everything government, with none of the runaround.
            </p>
        </div>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="group rounded-2xl border border-border/70 bg-card p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/[0.06]"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-chart-2/15 text-primary transition-transform group-hover:scale-110">
                <f.icon className="size-5.5" />
              </span>
              <h3 className="mt-4 text-base font-semibold tracking-tight">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {f.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ======================= HOW IT WORKS ======================== */}
      <section className="border-y border-border/60 bg-gradient-to-b from-muted/50 to-background">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">How it works</h2>
            <p className="mt-3 text-muted-foreground">
              From description to done — three steps, no queues.
            </p>
          </div>
          <div className="relative mt-10 grid gap-6 md:grid-cols-3">
            <div
              aria-hidden
              className="absolute left-[16%] right-[16%] top-8 hidden border-t-2 border-dashed border-primary/20 md:block"
            />
            {HOW_IT_WORKS.map((h, i) => (
              <div key={h.step} className="relative flex flex-col items-center text-center">
                <div className="relative z-10 flex size-16 items-center justify-center rounded-2xl border border-primary/20 bg-card shadow-sm">
                  <h.icon className="size-7 text-primary" />
                  <span className="absolute -right-1.5 -top-1.5 flex size-6 items-center justify-center rounded-full bg-gradient-to-br from-primary to-chart-2 text-[10px] font-bold text-white">
                    {i + 1}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-semibold">{h.title}</h3>
                <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-muted-foreground">
                  {h.text}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex justify-center">
            <Button
              size="lg"
              className="gap-2 bg-gradient-to-r from-primary to-chart-2"
              onClick={() => goRecommend()}
            >
              <Bot className="size-4" />
              Try the AI Assistant
            </Button>
          </div>
        </div>
      </section>

      {/* ===================== POPULAR SERVICES ====================== */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Popular services
            </h2>
            <p className="mt-2 text-muted-foreground">
              The most-used city services, ready when you are.
            </p>
          </div>
          <Button variant="outline" className="gap-1.5" onClick={() => navigate("/services")}>
            View all services
            <ArrowRight className="size-4" />
          </Button>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {getPopularServices().slice(0, 6).map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </div>
      </section>

      {/* ========================== CTA ============================== */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-chart-2 px-6 py-12 text-center text-white sm:px-12">
          <div
            aria-hidden
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 30%, rgba(255,255,255,0.35) 0, transparent 40%), radial-gradient(circle at 80% 70%, rgba(255,255,255,0.25) 0, transparent 40%)",
            }}
          />
          <div className="relative">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Stop guessing which office to visit.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-white/85">
              Tell CITYServ what you need and get the service, department,
              documents, and next steps in under a minute.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button
                size="lg"
                variant="secondary"
                className="bg-white text-primary hover:bg-white/90"
                onClick={() => goRecommend()}
              >
                <Sparkles className="size-4" />
                Get Recommendations
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
                onClick={() => navigate("/grievances")}
              >
                Report a Problem
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
