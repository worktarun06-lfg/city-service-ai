import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  BrainCircuit,
  Bot,
  GraduationCap,
  Landmark,
  MessageSquareText,
  Route,
  School,
  Sparkles,
  Target,
  Trees,
  Workflow,
  Wrench,
} from "lucide-react";
import { useNavigate } from "react-router";

const TECH = [
  {
    icon: BrainCircuit,
    title: "Artificial Intelligence",
    text: "An intent-matching engine maps free-text citizen requests to the most relevant services and departments.",
  },
  {
    icon: MessageSquareText,
    title: "Natural Language Processing",
    text: "Tokenization, stop-word removal, and keyword scoring convert everyday language into structured service intent.",
  },
  {
    icon: Target,
    title: "Recommendation Algorithms",
    text: "Weighted relevance scoring ranks services with explainable match percentages and human-readable reasons.",
  },
  {
    icon: Workflow,
    title: "Machine Learning",
    text: "The scoring model is designed to be swapped for an ML-backed ranker as interaction data accumulates.",
  },
  {
    icon: Bot,
    title: "Chatbot Technologies",
    text: "A conversational assistant with typing feedback, suggested replies, and service cards guides citizens end-to-end.",
  },
  {
    icon: Route,
    title: "Process Guidance",
    text: "Every recommendation carries documents, eligibility, fees, timelines, and step-by-step application paths.",
  },
];

const SDGS = [
  {
    icon: GraduationCap,
    number: "SDG 4",
    title: "Quality Education",
    text: "The platform is built as an engineering design project and doubles as a learning resource — its explainable recommendation logic, dataset design, and mock-AI architecture demonstrate applied NLP and system design concepts.",
  },
  {
    icon: Trees,
    number: "SDG 11",
    title: "Sustainable Cities and Communities",
    text: "By lowering the barrier to civic services and speeding grievance redressal, CityAssist AI supports inclusive, efficient, and responsive cities.",
  },
];

const STEPS = [
  {
    icon: MessageSquareText,
    title: "Describe",
    text: "Citizen types the problem in their own words — no forms, no jargon, no department codes.",
  },
  {
    icon: BrainCircuit,
    title: "Understand",
    text: "The NLP layer extracts intent and entities, then scores every service in the dataset.",
  },
  {
    icon: Sparkles,
    title: "Recommend",
    text: "Top matches are shown with relevance, required documents, and a 'why this was recommended' explanation.",
  },
  {
    icon: Wrench,
    title: "Act",
    text: "Citizens start applications or file grievances; staff track everything in the admin console.",
  },
];

export default function About() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="grid-bg absolute inset-0" aria-hidden />
        <div className="relative mx-auto w-full max-w-4xl px-4 py-16 text-center sm:px-6">
          <Badge variant="outline" className="gap-1.5 border-primary/25 bg-primary/5 text-primary">
            <Landmark className="size-3.5" />
            About the project
          </Badge>
          <h1 className="mt-4 text-balance text-3xl font-extrabold tracking-tight sm:text-5xl">
            AI-Based Recommendation Systems for City Services
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            CityAssist AI simplifies access to government and municipal services
            by helping citizens identify the appropriate service, department,
            required documents, and procedure — using natural language instead
            of bureaucratic forms.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button
              size="lg"
              className="gap-2 bg-gradient-to-r from-primary to-chart-2"
              onClick={() => navigate("/recommend")}
            >
              <Sparkles className="size-4" />
              Try the recommender
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate("/services")}>
              Explore services
            </Button>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6">
        <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
          How it works
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">
          Four stages take a citizen from a plain-language problem to a concrete
          next step.
        </p>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <div
              key={s.title}
              className="relative rounded-2xl border border-border/70 bg-card p-6 shadow-sm"
            >
              <span className="absolute right-5 top-4 text-3xl font-extrabold text-primary/10">
                {i + 1}
              </span>
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <s.icon className="size-5.5" />
              </span>
              <h3 className="mt-4 font-semibold">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {s.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Technology */}
      <section className="border-y border-border/60 bg-gradient-to-b from-muted/50 to-background">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
            Key technology concepts
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">
            The platform demonstrates the core ideas behind modern
            recommendation-driven public service delivery.
          </p>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TECH.map((t) => (
              <div
                key={t.title}
                className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-chart-2/15 text-primary">
                  <t.icon className="size-5.5" />
                </span>
                <h3 className="mt-4 font-semibold">{t.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {t.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SDG */}
      <section id="sdg" className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6">
        <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
          SDG alignment
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">
          This project contributes to two United Nations Sustainable
          Development Goals.
        </p>
        <div className="mt-9 grid gap-5 md:grid-cols-2">
          {SDGS.map((sdg) => (
            <div
              key={sdg.number}
              className="relative overflow-hidden rounded-2xl border border-border/70 bg-card p-7 shadow-sm"
            >
              <div className="flex items-center gap-4">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-chart-2 text-white">
                  <sdg.icon className="size-6" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-primary">
                    {sdg.number}
                  </p>
                  <h3 className="text-lg font-bold tracking-tight">{sdg.title}</h3>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                {sdg.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Scope note */}
      <section className="mx-auto w-full max-w-4xl px-4 pb-16 sm:px-6">
        <div className="rounded-2xl border border-primary/20 bg-primary/[0.04] p-7 text-center">
          <School className="mx-auto size-7 text-primary" />
          <h2 className="mt-3 text-lg font-bold">
            Built as an Engineering Design Project
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Version 1 focuses on one core loop: a citizen describes a problem
            and receives the right service, department, documents, and next
            steps — useful for both citizens and municipal staff. The mock AI is
            fully local; a real LLM can be connected later without changing the
            UI.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Button onClick={() => navigate("/recommend")} className="gap-2">
              <Sparkles className="size-4" />
              Get recommendations
            </Button>
            <Button variant="outline" onClick={() => navigate("/admin")}>
              View staff console
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
