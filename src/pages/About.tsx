import { Button } from "@/components/ui/button";
import { MetaLabel, Reveal, RevealWords } from "@/components/fx/Reveal";
import {
  BrainCircuit,
  Bot,
  GraduationCap,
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
    text: "An intent-matching engine maps free-text customer requests to the most relevant services and departments.",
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
    text: "A conversational assistant with typing feedback, suggested replies, and service cards guides customers end-to-end.",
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
    text: "By lowering the barrier to government services and speeding up grievance redressal, CITYServ supports inclusive, efficient, and responsive cities.",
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
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 60% 60% at 50% 20%, rgba(99,102,241,0.10), transparent 70%)",
          }}
        />
        <div className="relative mx-auto w-full max-w-4xl px-5 pb-20 pt-28 text-center sm:px-8">
          <MetaLabel status="online">About the project</MetaLabel>
          <h1 className="mt-5 text-[clamp(2.4rem,5.5vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.02em]">
            <RevealWords text="AI-BASED RECOMMENDATION" />
            <br />
            <span className="bg-gradient-to-r from-[#818cf8] to-[#c4b5fd] bg-clip-text text-transparent">
              <RevealWords text="SYSTEMS FOR CITY SERVICES." delay={0.2} />
            </span>
          </h1>
          <Reveal delay={0.3}>
            <p className="mx-auto mt-6 max-w-2xl text-pretty font-light leading-relaxed text-white/55">
              CITYServ simplifies access to government services by helping
              customers identify the appropriate service, department, required
              documents, and procedure — using natural language instead of
              bureaucratic forms.
            </p>
          </Reveal>
          <Reveal delay={0.4}>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button
                size="lg"
                className="h-12 gap-2 rounded-[4px] bg-[#6366f1] font-mono text-xs uppercase tracking-[0.16em] shadow-[0_0_28px_rgba(99,102,241,0.35)] hover:bg-[#6366f1]/90"
                onClick={() => navigate("/recommend")}
              >
                <Sparkles className="size-4" />
                Try the recommender
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-12 rounded-[4px] border-white/15 bg-transparent font-mono text-xs uppercase tracking-[0.16em] text-white hover:bg-white/5 hover:text-white"
                onClick={() => navigate("/services")}
              >
                Explore services
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 py-16 sm:px-8">
        <MetaLabel>Process</MetaLabel>
        <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">How it works</h2>
        <p className="mt-3 max-w-xl font-light text-white/50">
          Four stages take a customer from a plain-language question to a concrete
          next step.
        </p>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.08}>
              <div className="group relative h-full border border-white/[0.08] bg-[#0b0b12]/70 p-6 transition-colors hover:border-[#6366f1]/40">
                <span className="absolute right-5 top-4 font-mono text-3xl font-bold text-white/[0.07] transition-colors group-hover:text-[#6366f1]/30">
                  0{i + 1}
                </span>
                <span className="grid size-11 place-items-center border border-white/10 bg-white/[0.04] text-[#a5b4fc]">
                  <s.icon className="size-5" />
                </span>
                <h3 className="mt-4 font-semibold text-white">{s.title}</h3>
                <p className="mt-1.5 text-sm font-light leading-relaxed text-white/45">
                  {s.text}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Technology */}
      <section className="border-y border-white/[0.06] bg-white/[0.015]">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
          <MetaLabel>Stack</MetaLabel>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Key technology concepts
          </h2>
          <p className="mt-3 max-w-xl font-light text-white/50">
            The platform demonstrates the core ideas behind modern
            recommendation-driven public service delivery.
          </p>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TECH.map((t, i) => (
              <Reveal key={t.title} delay={i * 0.06}>
                <div className="h-full border border-white/[0.08] bg-[#0b0b12]/70 p-6 transition-all hover:-translate-y-0.5 hover:border-[#6366f1]/40">
                  <span className="grid size-11 place-items-center border border-white/10 bg-white/[0.04] text-[#a5b4fc]">
                    <t.icon className="size-5" />
                  </span>
                  <h3 className="mt-4 font-semibold text-white">{t.title}</h3>
                  <p className="mt-1.5 text-sm font-light leading-relaxed text-white/45">
                    {t.text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SDG */}
      <section id="sdg" className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 py-16 sm:px-8">
        <MetaLabel>Impact</MetaLabel>
        <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">SDG alignment</h2>
        <p className="mt-3 max-w-xl font-light text-white/50">
          This project contributes to two United Nations Sustainable
          Development Goals.
        </p>
        <div className="mt-9 grid gap-5 md:grid-cols-2">
          {SDGS.map((sdg) => (
            <div
              key={sdg.number}
              className="relative overflow-hidden border border-white/[0.08] bg-[#0b0b12]/70 p-7"
            >
              <div className="flex items-center gap-4">
                <span className="grid size-12 place-items-center rounded-[6px] bg-[#6366f1] text-white shadow-[0_0_28px_rgba(99,102,241,0.4)]">
                  <sdg.icon className="size-6" />
                </span>
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-[#a5b4fc]">
                    {sdg.number}
                  </p>
                  <h3 className="text-lg font-bold tracking-tight text-white">{sdg.title}</h3>
                </div>
              </div>
              <p className="mt-4 text-sm font-light leading-relaxed text-white/50">
                {sdg.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Scope note */}
      <section className="mx-auto w-full max-w-4xl px-5 pb-20 sm:px-8">
        <div className="relative overflow-hidden border border-[#6366f1]/25 bg-[#6366f1]/[0.05] p-8 text-center">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 60% 80% at 50% 100%, rgba(99,102,241,0.10), transparent 70%)",
            }}
          />
          <School className="relative mx-auto size-7 text-[#a5b4fc]" />
          <h2 className="relative mt-3 text-lg font-bold text-white">
            Built as an Engineering Design Project
          </h2>
          <p className="relative mx-auto mt-2 max-w-2xl text-sm font-light leading-relaxed text-white/50">
            Version 1 focuses on one core loop: a customer describes what they
            need and receives the right service, department, documents, and
            next steps — useful for both customers and service staff. The mock AI
            is fully local; a real LLM can be connected later without changing
            the UI.
          </p>
          <div className="relative mt-5 flex flex-wrap justify-center gap-3">
            <Button
              onClick={() => navigate("/recommend")}
              className="gap-2 rounded-[4px] bg-[#6366f1] hover:bg-[#6366f1]/90"
            >
              <Sparkles className="size-4" />
              Get recommendations
            </Button>
            <Button
              variant="outline"
              className="rounded-[4px] border-white/15 bg-transparent text-white hover:bg-white/5 hover:text-white"
              onClick={() => navigate("/admin")}
            >
              View staff console
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
