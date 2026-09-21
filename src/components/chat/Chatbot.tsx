import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { getServiceById } from "@/data/services";
import { getRecommendations } from "@/lib/recommend";
import { addSearch, readStorage, writeStorage } from "@/lib/storage";import { Bot, Eraser, Landmark, MapPin, SendHorizonal, Sparkles, X } from "lucide-react";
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
  text: "Hi! I'm CityAssist AI. Tell me what you need help with, and I'll help you find the right city service.",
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
      const raw = window.localStorage.getItem("cityassist:chat");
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
      writeStorage("cityassist:chat", messages.slice(-30));
    } catch {
      // ignore
    }
  }, [messages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight });
    }
  }, [messages, typing, open]);

  // Proactive nudge once per session
  useEffect(() => {
    if (open) return;
    try {
      if (window.sessionStorage.getItem("cityassist:nudged") === "1") return;
      const timer = setTimeout(() => {
        setUnread((u) => u + 1);
        window.sessionStorage.setItem("cityassist:nudged", "1");
      }, 12000);
      return () => clearTimeout(timer);
    } catch {
      // ignore
    }
  }, [open]);

  const pushAiReply = (userQuery: string) => {
    const language = readStorage<string>("cityassist:chatLanguage", "English");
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
    writeStorage("cityassist:chat", [GREETING]);
  };

  return (
    <>
      {/* Floating launcher */}
      <button
        aria-label="Open CityAssist AI chat"
        onClick={() => {
          setOpen((o) => !o);
          setUnread(0);
        }}
        className="fixed bottom-5 right-5 z-50 flex size-14 items-center justify-center rounded-full bg-gradient-to-br from-primary to-chart-2 text-white shadow-lg shadow-primary/25 transition-transform hover:scale-105 active:scale-95"
      >
        {open ? <X className="size-6" /> : <Bot className="size-6" />}
        {!open && unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 size-4 rounded-full bg-destructive ring-2 ring-background" />
        )}
      </button>

      {/* Chat window */}
      {open && (
        <div className="fixed bottom-24 right-5 z-50 flex h-[560px] max-h-[calc(100vh-7rem)] w-[min(400px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-2xl">
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-border/70 bg-gradient-to-r from-primary to-chart-2 px-4 py-3.5 text-white">
            <span className="flex size-9 items-center justify-center rounded-full bg-white/15">
              <Landmark className="size-5" />
            </span>
            <div className="flex-1 leading-tight">
              <p className="text-sm font-semibold">CityAssist AI</p>
              <p className="flex items-center gap-1 text-[11px] text-white/85">
                <span className="size-1.5 rounded-full bg-emerald-300" />
                Online — municipal service assistant
              </p>
            </div>
            <button
              aria-label="Clear chat"
              onClick={clearChat}
              className="rounded-md p-1.5 transition-colors hover:bg-white/15"
            >
              <Eraser className="size-4" />
            </button>
            <button
              aria-label="Close chat"
              onClick={() => setOpen(false)}
              className="rounded-md p-1.5 transition-colors hover:bg-white/15"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto bg-muted/40 px-3 py-3">
            <div className="flex flex-col gap-3">
              {messages.map((m) => (
                <div key={m.id} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      m.role === "user"
                        ? "rounded-br-md bg-primary text-primary-foreground"
                        : "rounded-bl-md border border-border/60 bg-card text-card-foreground"
                    }`}
                  >
                    <p className="whitespace-pre-line">{m.text}</p>

                    {m.serviceCards && m.serviceCards.length > 0 && (
                      <div className="mt-2.5 flex flex-col gap-2">
                        {m.serviceCards.map((id) => {
                          const svc = getServiceById(id);
                          if (!svc) return null;
                          return (
                            <div
                              key={id}
                              className="rounded-xl border border-border/70 bg-background p-3"
                            >
                              <div className="flex items-start gap-2.5">
                                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                  <svc.icon className="size-4" />
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate text-[13px] font-semibold">
                                    {svc.name}
                                  </p>
                                  <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                                    <MapPin className="size-3" />
                                    {svc.department}
                                  </p>
                                </div>
                              </div>
                              <div className="mt-2.5 flex gap-2">
                                <Button
                                  size="sm"
                                  className="h-7 flex-1 text-xs"
                                  onClick={() => {
                                    setOpen(false);
                                    navigate(`/services/${svc.id}`);
                                  }}
                                >
                                  View Details
                                </Button>
                                {svc.category === "Waste Management" ||
                                svc.category === "Roads & Infrastructure" ? (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-7 flex-1 text-xs"
                                    onClick={() => {
                                      setOpen(false);
                                      navigate("/grievances");
                                    }}
                                  >
                                    Submit Complaint
                                  </Button>
                                ) : (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-7 flex-1 text-xs"
                                    onClick={() => {
                                      setOpen(false);
                                      navigate(`/recommend?q=${encodeURIComponent(svc.name)}`);
                                    }}
                                  >
                                    Start Application
                                  </Button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {m.suggestions && m.suggestions.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {m.suggestions.map((s) => (
                          <button
                            key={s}
                            onClick={() => handleSend(s)}
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                              m.role === "user"
                                ? "border-white/30 text-white hover:bg-white/15"
                                : "border-primary/30 bg-primary/5 text-primary hover:bg-primary/10"
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {typing && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-border/60 bg-card px-3.5 py-3">
                    <span className="size-1.5 animate-bounce rounded-full bg-primary/70 [animation-delay:0ms]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-primary/70 [animation-delay:150ms]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-primary/70 [animation-delay:300ms]" />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="border-t border-border/70 bg-card p-3"
          >
            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe your problem…"
                className="h-10 flex-1 rounded-xl border border-border bg-background px-3.5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50"
              />
              <Button
                type="submit"
                size="icon"
                aria-label="Send message"
                className="size-10 shrink-0 rounded-xl bg-gradient-to-br from-primary to-chart-2"
                disabled={!input.trim()}
              >
                <SendHorizonal className="size-4" />
              </Button>
            </div>
            <p className="mt-2 flex items-center gap-1 text-[10px] text-muted-foreground">
              <Sparkles className="size-3" />
              Mock AI demo — responses are generated from the built-in service
              dataset.
            </p>
          </form>
        </div>
      )}
    </>
  );
}
