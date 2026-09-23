import { Button } from "@/components/ui/button";
import { getServiceById } from "@/data/services";
import { getRecommendations } from "@/lib/recommend";
import { addSearch, readStorage, writeStorage } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { ArrowRight, ArrowUpRight, Eraser, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";

interface ChatMessage {
  id: string;
  role: "user" | "ai";
  text: string;
  serviceCards?: string[]; // service ids to render as cards
  suggestions?: string[];
}

const GREETING: ChatMessage = {
  id: "greeting",
  role: "ai",
  text: "Hi, I'm CITYServ Assist. Tell me what you need help with, and I'll find the right government service for you.",
  suggestions: [
    "My garbage hasn't been collected for three days",
    "How can I pay my property tax?",
    "I want to apply for a birth certificate",
    "My street light is not working",
  ],
};

const GENERIC_SUGGESTIONS = [
  "How do I renew my driving licence?",
  "I moved to a new house, need to update address",
  "There's a pothole on my street",
  "How do I enroll my child in school?",
];

const OVERLAY_SUGGESTIONS = [
  "Find a service",
  "Report a problem",
  "Track my complaint",
  "Show services near me",
];

function mockChatResponse(
  query: string,
  language: string,
): { text: string; serviceCards?: string[]; suggestions?: string[] } {
  const recs = getRecommendations(query, {}, 2);

  if (recs.length === 0) {
    return {
      text: "I couldn't identify a specific service from that. Could you describe the problem in a bit more detail — for example where it happened and what's wrong?",
      suggestions: GENERIC_SUGGESTIONS,
    };
  }

  const top = recs[0];
  const langNote =
    language !== "English" ? `\n\n(Replying in ${language} in the live deployment.)` : "";

  if (top.service.availability !== "offline") {
    return {
      text: `I can help with that. Based on your description, the relevant service is ${top.service.name} from the ${top.service.department}.${langNote}`,
      serviceCards: recs.map((r) => r.service.id),
      suggestions: ["Tell me the required documents", "Start application", "Report something else"],
    };
  }
  return {
    text: `Based on your location, the relevant service is ${top.service.name} (${top.service.department}). This one is handled in person, so carry the documents listed below.${langNote}`,
    serviceCards: recs.map((r) => r.service.id),
    suggestions: ["Tell me the required documents", "Where is the office?", "Report something else"],
  };
}

function docAnswer(query: string): string | null {
  const recs = getRecommendations(query, {}, 1);
  if (recs.length === 0) return null;
  const docs = recs[0].service.documents.slice(0, 4);
  return `To apply for ${recs[0].service.name}, keep these ready:\n${docs
    .map((d) => `• ${d}`)
    .join("\n")}`;
}

/** Very light intent layer — extend this before wiring a real LLM. */
function classifyIntent(query: string): "documents" | "search" | "unknown" {
  const q = query.toLowerCase();
  if (/(document|documents|paper|paperwork|required|carry)/.test(q)) return "documents";
  if (q.trim().length > 0) return "search";
  return "unknown";
}

export function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const raw = window.localStorage.getItem("cityserv:chat");
      return raw ? (JSON.parse(raw) as ChatMessage[]) : [GREETING];
    } catch {
      return [GREETING];
    }
  });
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [unread, setUnread] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Persist chat
  useEffect(() => {
    try {
      writeStorage("cityserv:chat", messages.slice(-30));
    } catch {
      // ignore
    }
  }, [messages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight });
    }
  }, [messages, typing, open]);

  // Lock body scroll while overlay is open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Proactive nudge once per session
  useEffect(() => {
    if (open) return;
    try {
      if (window.sessionStorage.getItem("cityserv:nudged") === "1") return;
      const timer = setTimeout(() => {
        setUnread((u) => u + 1);
        window.sessionStorage.setItem("cityserv:nudged", "1");
      }, 12000);
      return () => clearTimeout(timer);
    } catch {
      // ignore
    }
  }, [open]);

  const pushAiReply = (userQuery: string) => {
    const language = readStorage<string>("cityserv:chatLanguage", "English");
    setTyping(true);
    const delay = 700 + Math.random() * 600;

    setTimeout(() => {
      const intent = classifyIntent(userQuery);
      let reply: { text: string; serviceCards?: string[]; suggestions?: string[] };

      if (intent === "documents") {
        const docText = docAnswer(userQuery);
        reply = docText
          ? { text: docText, suggestions: ["Start application", "Ask something else"] }
          : mockChatResponse(userQuery, language);
      } else {
        reply = mockChatResponse(userQuery, language);
      }

      setTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: "ai",
          text: reply.text,
          serviceCards: reply.serviceCards,
          suggestions: reply.suggestions,
        },
      ]);
    }, delay);
  };

  const handleSend = (text?: string) => {
    const content = (text ?? input).trim();
    if (!content) return;
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: "user", text: content }]);
    setInput("");
    addSearch(content, null);
    pushAiReply(content);
  };

  const clearChat = () => {
    setMessages([GREETING]);
    writeStorage("cityserv:chat", [GREETING]);
  };

  const staticIntent = (s: string) => {
    const q = s.toLowerCase();
    if (q.includes("report") || q.includes("complaint") || q.includes("track")) {
      setOpen(false);
      navigate(q.includes("track") ? "/grievances" : "/grievances");
      return true;
    }
    if (q.includes("near me") || q.includes("find a service")) {
      setOpen(false);
      navigate("/services");
      return true;
    }
    return false;
  };

  return (
    <>
      {/* Floating launcher — minimal "AI" with pulsing indicator */}
      <motion.button
        aria-label="Open CITYServ Assist"
        onClick={() => {
          setOpen((o) => !o);
          setUnread(0);
        }}
        whileTap={{ scale: 0.92 }}
        className="fixed bottom-6 right-6 z-[90] grid size-14 place-items-center rounded-full border border-white/10 bg-[#0b0b12]/90 text-white shadow-[0_0_40px_rgba(99,102,241,0.35)] backdrop-blur-xl transition-colors hover:border-[#6366f1]/50"
      >
        {open ? (
          <X className="size-5" />
        ) : (
          <span className="flex flex-col items-center gap-0.5">
            <span className="font-mono text-[13px] font-bold tracking-widest">AI</span>
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-70" />
              <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
            </span>
          </span>
        )}
        {!open && unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 size-3.5 rounded-full bg-[#6366f1] ring-2 ring-[#050508]" />
        )}
      </motion.button>

      {/* Immersive overlay */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[80] flex flex-col bg-[#050508]/97 backdrop-blur-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="CITYServ AI assistant"
          >
            {/* ambient lighting */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-[#6366f1]/15 blur-[120px]" />
              <div className="absolute bottom-0 right-1/4 h-80 w-80 rounded-full bg-[#8b5cf6]/10 blur-[120px]" />
            </div>

            {/* Header */}
            <div className="relative mx-auto flex w-full max-w-3xl items-center justify-between border-b border-white/[0.06] px-5 py-4 sm:px-8">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-[6px] bg-[#6366f1] font-mono text-[11px] font-bold text-white shadow-[0_0_24px_rgba(99,102,241,0.45)]">
                  C
                </span>
                <div className="leading-tight">
                  <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.24em] text-white">
                    CityAssist AI
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/45">
                    <span className="relative flex size-1.5">
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                      <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
                    </span>
                    Your city, understood.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  aria-label="Clear chat"
                  onClick={clearChat}
                  className="grid size-9 place-items-center rounded-[4px] text-white/45 transition-colors hover:bg-white/5 hover:text-white"
                >
                  <Eraser className="size-4" />
                </button>
                <button
                  aria-label="Close assistant"
                  onClick={() => setOpen(false)}
                  className="grid size-9 place-items-center rounded-[4px] text-white/45 transition-colors hover:bg-white/5 hover:text-white"
                >
                  <X className="size-4.5" />
                </button>
              </div>
            </div>

            {/* Messages — large conversational typography */}
            <div ref={scrollRef} className="relative flex-1 overflow-y-auto">
              <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-5 py-8 sm:px-8">
                {messages.map((m) => (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className={cn(
                      "max-w-[92%] sm:max-w-[85%]",
                      m.role === "user" ? "self-end text-right" : "self-start",
                    )}
                  >
                    <p
                      className={cn(
                        "font-mono text-[9px] uppercase tracking-[0.24em]",
                        m.role === "user" ? "text-white/35" : "text-[#a5b4fc]/70",
                      )}
                    >
                      {m.role === "user" ? "You" : "CityAssist AI"}
                    </p>
                    <p
                      className={cn(
                        "mt-2 whitespace-pre-line text-lg font-light leading-relaxed tracking-tight sm:text-xl",
                        m.role === "user" ? "text-white/75" : "text-white",
                      )}
                    >
                      {m.text}
                    </p>

                    {m.serviceCards && m.serviceCards.length > 0 && (
                      <div className="mt-4 flex flex-col gap-2.5">
                        {m.serviceCards.map((id, i) => {
                          const svc = getServiceById(id);
                          if (!svc) return null;
                          return (
                            <button
                              key={id}
                              onClick={() => {
                                setOpen(false);
                                navigate(`/services/${svc.id}`);
                              }}
                              className="group flex w-full items-center gap-4 border border-white/10 bg-white/[0.03] px-4 py-3.5 text-left transition-colors hover:border-[#6366f1]/50 hover:bg-[#6366f1]/[0.06]"
                            >
                              <span className="font-mono text-[10px] text-white/30">
                                0{i + 1}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-medium text-white">
                                  {svc.name}
                                </span>
                                <span className="mt-0.5 block truncate font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">
                                  {svc.department}
                                </span>
                              </span>
                              <ArrowUpRight className="size-4 shrink-0 text-white/35 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#a5b4fc]" />
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {m.suggestions && m.suggestions.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {m.suggestions.map((s) => (
                          <button
                            key={s}
                            onClick={() => {
                              if (!staticIntent(s)) handleSend(s);
                            }}
                            className="border border-white/12 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/60 transition-colors hover:border-[#6366f1]/60 hover:text-white"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ))}

                {typing && (
                  <div className="self-start">
                    <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-[#a5b4fc]/70">
                      CityAssist AI
                    </p>
                    <div className="mt-2 flex items-center gap-1.5">
                      <span className="size-1.5 animate-bounce rounded-full bg-[#a5b4fc] [animation-delay:0ms]" />
                      <span className="size-1.5 animate-bounce rounded-full bg-[#a5b4fc] [animation-delay:150ms]" />
                      <span className="size-1.5 animate-bounce rounded-full bg-[#a5b4fc] [animation-delay:300ms]" />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Input */}
            <div className="relative border-t border-white/[0.06]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="mx-auto w-full max-w-3xl px-5 py-4 sm:px-8"
              >
                <div className="flex items-center gap-3 border border-white/12 bg-white/[0.03] px-4 py-2 transition-all focus-within:border-[#6366f1]/60 focus-within:shadow-[0_0_32px_rgba(99,102,241,0.15)]">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Describe what you need…"
                    aria-label="Message CityAssist AI"
                    className="h-11 flex-1 bg-transparent text-base text-white outline-none placeholder:text-white/30"
                  />
                  <Button
                    type="submit"
                    size="icon"
                    aria-label="Send message"
                    disabled={!input.trim()}
                    className="size-9 shrink-0 rounded-[4px] bg-[#6366f1] text-white shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:bg-[#6366f1]/90"
                  >
                    <ArrowRight className="size-4" />
                  </Button>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {OVERLAY_SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          if (!staticIntent(s)) handleSend(s);
                        }}
                        className="border border-white/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-white/45 transition-colors hover:border-[#6366f1]/50 hover:text-white"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/25">
                    Mock AI · built-in dataset
                  </p>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
