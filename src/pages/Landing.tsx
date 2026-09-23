import { Button } from "@/components/ui/button";
import { ServiceCard } from "@/components/services/ServiceCard";
import { CityCanvas } from "@/components/fx/CityCanvas";
import { CountUp, MetaLabel, Reveal, RevealWords } from "@/components/fx/Reveal";
import { getPopularServices } from "@/data/services";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

const EXAMPLE_QUERIES = [
  "I need to renew my driving licence…",
  "My street light isn't working…",
  "I need a birth certificate…",
  "I want to pay property tax…",
];

export default function Landing() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [phIndex, setPhIndex] = useState(0);
  const [focused, setFocused] = useState(false);

  // Rotating placeholder
  useEffect(() => {
    if (focused || query) return;
    const iv = setInterval(() => setPhIndex((i) => (i + 1) % EXAMPLE_QUERIES.length), 2800);
    return () => clearInterval(iv);
  }, [focused, query]);

  const goRecommend = (q?: string) => {
    const target = q ?? query;
    navigate(
      target.trim() ? `/recommend?q=${encodeURIComponent(target.trim())}` : "/recommend",
    );
  };

  return (
    <div className="flex flex-col">
      {/* ============================================================
          HERO — full-viewport cinematic experience
      ============================================================ */}
      <section className="relative flex min-h-[100svh] flex-col overflow-hidden">
        {/* Interactive city background */}
        <CityCanvas className="absolute inset-0" />

        {/* Atmospheric lighting */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 50% at 50% 38%, rgba(99,102,241,0.10), transparent 70%)",
          }}
        />
        {/* Fade into page background at the bottom */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#050508]"
        />

        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-5 pb-16 pt-28 sm:px-8">
          {/* Status strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="flex flex-wrap items-center gap-x-6 gap-y-2"
          >
            <MetaLabel status="online">System Status · Online</MetaLabel>
            <MetaLabel status="ready">AI Engine · Ready</MetaLabel>
            <MetaLabel className="hidden sm:inline-flex">City Services · 33 Available</MetaLabel>
          </motion.div>

          {/* Headline */}
          <h1 className="mt-8 text-[clamp(3rem,9.5vw,8.5rem)] font-bold leading-[0.95] tracking-[-0.03em]">
            <span className="block">
              <RevealWords text="THE CITY" delay={0.15} stagger={0.09} />
            </span>
            <span className="block bg-gradient-to-r from-[#818cf8] via-[#a5b4fc] to-[#c4b5fd] bg-clip-text text-transparent">
              <RevealWords text="STARTS" delay={0.35} stagger={0.09} />
            </span>
            <span className="block">
              <RevealWords text="WITH YOU." delay={0.55} stagger={0.09} />
            </span>
          </h1>

          {/* Sub + input */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.85, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 max-w-2xl"
          >
            <p className="text-lg font-light leading-relaxed text-white/55 sm:text-xl">
              <span className="font-semibold text-white">CityAssist AI.</span>{" "}
              An intelligent interface for navigating your city.
            </p>

            {/* The AI input — the star */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                goRecommend();
              }}
              className="group relative mt-6"
            >
              <div
                className={cnInput(
                  "relative flex items-center gap-3 border px-5 transition-all duration-300",
                  focused
                    ? "border-[#6366f1]/70 bg-[#6366f1]/[0.05] shadow-[0_0_60px_rgba(99,102,241,0.25)]"
                    : "border-white/12 bg-white/[0.03] hover:border-white/25",
                )}
              >
                <span
                  className={cnInput(
                    "relative flex size-2 shrink-0 rounded-full transition-colors",
                    focused ? "bg-[#a5b4fc]" : "bg-emerald-400",
                  )}
                >
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-current opacity-60" />
                </span>
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
                  AI Ready
                </span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  placeholder={
                    focused
                      ? "Describe what you need…"
                      : EXAMPLE_QUERIES[phIndex]
                  }
                  aria-label="What do you need help with?"
                  data-cursor="ask"
                  className="h-16 w-full bg-transparent text-base text-white outline-none placeholder:text-white/40 sm:text-lg"
                />
                <Button
                  type="submit"
                  className="hidden h-11 shrink-0 gap-2 rounded-[4px] bg-[#6366f1] px-5 font-mono text-[11px] uppercase tracking-[0.14em] shadow-[0_0_24px_rgba(99,102,241,0.4)] hover:bg-[#6366f1]/90 sm:inline-flex"
                >
                  Ask AI
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                </Button>
              </div>
            </form>

            {/* Mobile submit + example chips */}
            <div className="mt-5 flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                {EXAMPLE_QUERIES.map((q) => (
                  <button
                    key={q}
                    onClick={() => goRecommend(q.replace("…", ""))}
                    className="border border-white/10 bg-white/[0.02] px-3 py-1.5 text-xs text-white/50 transition-all hover:border-[#6366f1]/50 hover:text-white"
                  >
                    {q}
                  </button>
                ))}
              </div>
              <Button
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[4px] bg-[#6366f1] font-mono text-xs uppercase tracking-[0.14em] shadow-[0_0_24px_rgba(99,102,241,0.4)] sm:hidden"
                onClick={() => goRecommend()}
              >
                Ask CityAssist AI
                <ArrowRight className="size-4" />
              </Button>
              <button
                onClick={() => navigate("/services")}
                className="group flex w-fit items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-white/45 transition-colors hover:text-white"
              >
                Browse services
                <span className="h-px w-8 bg-white/25 transition-all group-hover:w-12 group-hover:bg-[#6366f1]" />
              </button>
            </div>
          </motion.div>
        </div>

        {/* Scroll hint */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6, duration: 1 }}
          className="pointer-events-none absolute bottom-6 left-1/2 z-10 -translate-x-1/2"
        >
          <div className="flex flex-col items-center gap-2">
            <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-white/30">
              Scroll
            </span>
            <div className="h-8 w-px overflow-hidden bg-white/10">
              <motion.div
                animate={{ y: [-32, 32] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                className="h-full w-px bg-[#a5b4fc]"
              />              </div>
          </div>
        </motion.div>
      </section>

      {/* ============================================================
          SCROLL STORYTELLING
      ============================================================ */}
      <section className="relative">
        {/* --- 01: YOU HAVE A PROBLEM --- */}
        <div className="mx-auto w-full max-w-[1440px] px-5 py-[14vh] sm:px-8">
          <Reveal>
            <p className="font-mono text-[11px] tracking-[0.3em] text-[#a5b4fc]/70">01</p>
          </Reveal>
          <h2 className="mt-4 text-[clamp(2.4rem,6.5vw,5.5rem)] font-bold leading-[1.02] tracking-[-0.02em]">
            <RevealWords text="YOU HAVE A PROBLEM." />
          </h2>
          <Reveal delay={0.25}>
            <p className="mt-6 max-w-xl text-lg font-light leading-relaxed text-white/50">
              A licence to renew. A certificate to request. A streetlight that's
              been out for weeks. The hard part was never the problem — it was
              finding the right desk in the right office.
            </p>
          </Reveal>
          <Reveal delay={0.4}>
            <h3 className="mt-12 text-[clamp(1.6rem,4vw,3rem)] font-semibold leading-tight tracking-[-0.02em] text-white/85">
              DON'T SEARCH FOR THE ANSWER.
              <br />
              <span className="text-[#a5b4fc]">DESCRIBE IT.</span>
            </h3>
          </Reveal>
        </div>

        {/* --- 02: DESCRIBE IT (typing demo) --- */}
        <div className="border-y border-white/[0.06] bg-white/[0.015]">
          <div className="mx-auto grid w-full max-w-[1440px] gap-10 px-5 py-[12vh] sm:px-8 lg:grid-cols-2 lg:items-center">
            <div>
              <Reveal>
                <p className="font-mono text-[11px] tracking-[0.3em] text-[#a5b4fc]/70">02</p>
              </Reveal>
              <h2 className="mt-4 text-[clamp(2.4rem,6vw,5rem)] font-bold leading-[1.02] tracking-[-0.02em]">
                <RevealWords text="DESCRIBE IT." />
              </h2>
              <Reveal delay={0.2}>
                <p className="mt-5 max-w-md text-lg font-light leading-relaxed text-white/50">
                  Plain words are enough. No forms, no department codes, no
                  bureaucratic vocabulary required.
                </p>
              </Reveal>
            </div>
            <Reveal delay={0.15} blur>
              <TypingDemo />
            </Reveal>
          </div>
        </div>

        {/* --- 03: THE PIPELINE (UNDERSTANDING → MATCHING → VERIFYING → RECOMMENDING) --- */}
        <div className="mx-auto w-full max-w-[1440px] px-5 py-[12vh] sm:px-8">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <Reveal delay={0.1} blur className="lg:order-2">
              <PipelineDemo />
            </Reveal>
            <div className="lg:order-1">
              <Reveal>
                <p className="font-mono text-[11px] tracking-[0.3em] text-[#a5b4fc]/70">03</p>
              </Reveal>
              <h2 className="mt-4 text-[clamp(2.4rem,6vw,5rem)] font-bold leading-[1.02] tracking-[-0.02em]">
                <RevealWords text="THE AI READS YOUR CITY." />
              </h2>
              <Reveal delay={0.2}>
                <p className="mt-5 max-w-md text-lg font-light leading-relaxed text-white/50">
                  Natural language becomes intent. Intent becomes a service. The
                  system maps every request to departments, documents, and
                  timelines — before you've finished your coffee.
                </p>
              </Reveal>
            </div>
          </div>
        </div>

        {/* --- 04: WE FOUND 3 SERVICES --- */}
        <div className="border-y border-white/[0.06] bg-white/[0.015]">
          <div className="mx-auto w-full max-w-[1440px] px-5 py-[12vh] sm:px-8">
            <Reveal>
              <p className="font-mono text-[11px] tracking-[0.3em] text-[#a5b4fc]/70">04</p>
            </Reveal>
            <h2 className="mt-4 text-[clamp(2.4rem,6.5vw,5.5rem)] font-bold leading-[1.02] tracking-[-0.02em]">
              <RevealWords text="WE FOUND 3 SERVICES." />
            </h2>
            <Reveal delay={0.25}>
              <p className="mt-5 max-w-xl text-lg font-light leading-relaxed text-white/50">
                Ranked by relevance, explained in plain language — with the
                documents, steps, and fees attached to each one.
              </p>
            </Reveal>
            <div className="mt-12 flex flex-col gap-3">
              {[
                { name: "Street Light Complaint", dept: "Municipal Infrastructure Department", pct: 94 },
                { name: "Property Tax Payment", dept: "Municipal Revenue Department", pct: 88 },
                { name: "Waste Collection Complaint", dept: "Sanitation Department", pct: 76 },
              ].map((r, i) => (
                <Reveal key={r.name} delay={0.1 + i * 0.12}>
                  <button
                    onClick={() => navigate("/recommend")}
                    className="group flex w-full items-center gap-5 border border-white/[0.08] bg-[#0b0b12]/60 px-5 py-5 text-left transition-all duration-300 hover:border-[#6366f1]/50 hover:bg-[#6366f1]/[0.05] sm:gap-8 sm:px-8"
                  >
                    <span className="font-mono text-sm text-white/25">0{i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-lg font-semibold tracking-tight sm:text-xl">
                        {r.name}
                      </span>
                      <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
                        {r.dept}
                      </span>
                    </span>
                    <span className="hidden w-40 sm:block">
                      <span className="block h-1 w-full overflow-hidden rounded-full bg-white/10">
                        <motion.span
                          initial={{ width: 0 }}
                          whileInView={{ width: `${r.pct}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1.1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                          className="block h-full rounded-full bg-gradient-to-r from-[#6366f1] to-[#a5b4fc]"
                        />
                      </span>
                    </span>
                    <span className="font-mono text-sm font-semibold text-[#a5b4fc]">
                      {r.pct}%
                    </span>
                    <ArrowUpRight className="size-5 shrink-0 text-white/30 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        {/* --- 05: RIGHT DEPARTMENT / DOCUMENTS / NEXT STEP --- */}
        <div className="mx-auto w-full max-w-[1440px] px-5 py-[14vh] sm:px-8">
          <div className="grid gap-10 lg:grid-cols-3">
            {[
              {
                n: "R1",
                t: "RIGHT DEPARTMENT.",
                d: "Every service maps to exactly one accountable office — no more being bounced between counters.",
              },
              {
                n: "R2",
                t: "RIGHT DOCUMENTS.",
                d: "Know precisely what to carry before you leave home. Fewer trips, faster approvals.",
              },
              {
                n: "R3",
                t: "RIGHT NEXT STEP.",
                d: "Applications, appointments, payments, or a filed grievance — the action is always one click away.",
              },
            ].map((item, i) => (
              <Reveal key={item.n} delay={i * 0.12}>
                <div className="group border-t border-white/10 pt-6 transition-colors hover:border-[#6366f1]/60">
                  <p className="font-mono text-[10px] tracking-[0.24em] text-white/30">
                    {item.n}
                  </p>
                  <h3 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                    {item.t}
                  </h3>
                  <p className="mt-3 text-sm font-light leading-relaxed text-white/45">
                    {item.d}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          POPULAR SERVICES — editorial strip
      ============================================================ */}
      <section className="border-t border-white/[0.06] bg-white/[0.015]">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-20 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <MetaLabel>Index · Popular</MetaLabel>
              <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                Most-used services
              </h2>
            </div>
            <button
              onClick={() => navigate("/services")}
              className="group flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-white/45 transition-colors hover:text-white"
            >
              Full directory
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {getPopularServices().slice(0, 6).map((s) => (
              <ServiceCard key={s.id} service={s} />
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          CTA — cinematic close
      ============================================================ */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 60% 55% at 50% 60%, rgba(99,102,241,0.14), transparent 70%)",
          }}
        />
        <div className="relative mx-auto w-full max-w-[1440px] px-5 py-[16vh] text-center sm:px-8">
          <MetaLabel status="online" className="justify-center">
            System Ready
          </MetaLabel>
          <h2 className="mt-6 text-[clamp(2.6rem,7vw,6rem)] font-bold leading-[1.0] tracking-[-0.02em]">
            <RevealWords text="CITY SERVICES" />
            <br />
            <span className="bg-gradient-to-r from-[#818cf8] to-[#c4b5fd] bg-clip-text text-transparent">
              <RevealWords text="WITHOUT THE SEARCH." delay={0.2} />
            </span>
          </h2>
          <Reveal delay={0.3}>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Button
                size="lg"
                onClick={() => goRecommend()}
                className="group h-14 gap-3 rounded-[4px] bg-[#6366f1] px-8 font-mono text-xs uppercase tracking-[0.16em] shadow-[0_0_40px_rgba(99,102,241,0.4)] hover:bg-[#6366f1]/90"
              >
                Get started
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate("/grievances")}
                className="h-14 rounded-[4px] border-white/15 bg-transparent px-8 font-mono text-xs uppercase tracking-[0.16em] text-white hover:bg-white/5 hover:text-white"
              >
                Report an issue
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

/** Animated typing demo for section 02 */
function TypingDemo() {
  const LINE = "My water supply has been interrupted.";
  const [chars, setChars] = useState(0);

  useEffect(() => {
    const iv = setInterval(() => {
      setChars((c) => (c >= LINE.length ? 0 : c + 1));
    }, 65);
    return () => clearInterval(iv);
  }, []);

  return (
    <div className="border border-white/10 bg-[#0b0b12]/80 p-1.5">
      <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-2.5">
        <span className="size-2 rounded-full bg-white/15" />
        <span className="size-2 rounded-full bg-white/15" />
        <span className="size-2 rounded-full bg-white/15" />
        <span className="ml-2 font-mono text-[9px] uppercase tracking-[0.2em] text-white/35">
          input · citizen request
        </span>
      </div>
      <div className="px-5 py-8">
        <p className="min-h-[3.5rem] font-mono text-lg text-white/90 sm:text-xl">
          {LINE.slice(0, chars)}
          <span className="ml-0.5 inline-block h-[1.2em] w-[2px] animate-pulse bg-[#a5b4fc] align-middle" />
        </p>
      </div>
    </div>
  );
}

/** Animated pipeline demo for section 03 */
function PipelineDemo() {
  const LABELS = ["UNDERSTANDING", "MATCHING", "VERIFYING", "RECOMMENDING"];
  const [active, setActive] = useState(0);

  useEffect(() => {
    const iv = setInterval(() => setActive((a) => (a + 1) % LABELS.length), 1400);
    return () => clearInterval(iv);
  }, []);

  return (
    <div className="border border-white/10 bg-[#0b0b12]/80 p-1.5">
      <div className="border-b border-white/[0.06] px-4 py-2.5">
        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/35">
          ai engine · processing
        </span>
      </div>
      <div className="flex flex-col gap-2 px-5 py-7">
        {LABELS.map((l, i) => (
          <div
            key={l}
            className={cnInput(
              "flex items-center justify-between border px-4 py-3 transition-all duration-500",
              i === active
                ? "border-[#6366f1]/60 bg-[#6366f1]/[0.08]"
                : i < active
                  ? "border-white/[0.06] opacity-45"
                  : "border-white/[0.06] opacity-25",
            )}
          >
            <span className="font-mono text-[11px] tracking-[0.22em] text-white/85">
              {l}
            </span>
            <span
              className={cnInput(
                "font-mono text-[9px]",
                i === active ? "text-[#a5b4fc]" : "text-white/25",
              )}
            >
              {i < active ? "✓ DONE" : i === active ? "● ACTIVE" : "QUEUED"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Local className joiner (avoids importing cn twice in one file) */
function cnInput(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
