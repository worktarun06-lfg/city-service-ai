import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { Globe, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { toast } from "sonner";

const LANGUAGES = ["English", "हिन्दी", "मराठी", "தமிழ்", "తెలుగు", "বাংলা"];
const LANG_KEY = "cityserv:chatLanguage";

const NAV_ITEMS = [
  { to: "/services", label: "Services" },
  { to: "/recommend", label: "AI Assistant" },
  { to: "/grievances", label: "Grievances" },
  { to: "/dashboard", label: "Dashboard" },
];

function readLanguage(): string {
  try {
    return window.localStorage.getItem(LANG_KEY) ?? "English";
  } catch {
    return "English";
  }
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState<string>(() =>
    typeof window === "undefined" ? "English" : readLanguage(),
  );
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const handleLanguage = (lang: string) => {
    setLanguage(lang);
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
    toast.success(`Language set to ${lang}`, {
      description: "AI responses will prefer this language.",
    });
  };

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    cn(
      "group relative px-1 py-2 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors",
      isActive ? "text-white" : "text-white/55 hover:text-white",
    );

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled || open
          ? "border-b border-white/[0.06] bg-[#050508]/80 backdrop-blur-xl"
          : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8">
        {/* Wordmark */}
        <Link to="/" className="flex items-center gap-2.5" aria-label="CITYServ home">
          <span className="grid size-8 place-items-center rounded-[6px] bg-[#6366f1] font-mono text-[11px] font-bold text-white shadow-[0_0_24px_rgba(99,102,241,0.45)]">
            C
          </span>
          <span className="text-[15px] font-semibold tracking-[0.08em] text-white">
            CITY<span className="text-[#a5b4fc]">SERV</span>
            <sup className="ml-0.5 align-super font-mono text-[8px] tracking-normal text-white/40">
              AI
            </sup>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkCls} end={item.to === "/"}>
              {({ isActive }) => (
                <>
                  {item.label}
                  <span
                    className={cn(
                      "absolute -bottom-0.5 left-0 h-px bg-gradient-to-r from-[#6366f1] to-transparent transition-all duration-300",
                      isActive ? "w-full" : "w-0 group-hover:w-2/3",
                    )}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right cluster */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-1.5 md:flex">
            <Globe className="size-3.5 text-white/35" />
            <select
              aria-label="Language"
              value={language}
              onChange={(e) => handleLanguage(e.target.value)}
              className="cursor-pointer border-none bg-transparent font-mono text-[11px] uppercase tracking-wider text-white/55 outline-none transition-colors hover:text-white [&>option]:bg-[#0b0b12] [&>option]:text-white"
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          {isAuthenticated ? (
            <>
              <button
                onClick={() => navigate("/dashboard")}
                className="hidden font-mono text-[11px] uppercase tracking-[0.18em] text-white/55 transition-colors hover:text-white sm:block"
              >
                {user?.name?.split(" ")[0] ?? "Account"}
              </button>
              <Button
                size="sm"
                onClick={() => navigate("/recommend")}
                className="h-9 gap-2 rounded-[4px] bg-white px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[#050508] shadow-[0_0_24px_rgba(99,102,241,0.25)] transition-shadow hover:shadow-[0_0_36px_rgba(99,102,241,0.45)]"
              >
                Ask AI ↗
              </Button>
            </>
          ) : (
            <>
              <button
                onClick={() => navigate("/auth")}
                className="hidden font-mono text-[11px] uppercase tracking-[0.18em] text-white/55 transition-colors hover:text-white sm:block"
              >
                Sign In
              </button>
              <Button
                size="sm"
                onClick={() => navigate("/auth")}
                className="h-9 gap-2 rounded-[4px] bg-white px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[#050508] shadow-[0_0_24px_rgba(99,102,241,0.25)] transition-shadow hover:shadow-[0_0_36px_rgba(99,102,241,0.45)]"
              >
                Ask AI ↗
              </Button>
            </>
          )}

          {/* Mobile toggle */}
          <button
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="grid size-9 place-items-center rounded-[4px] border border-white/10 text-white lg:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-white/[0.06] bg-[#050508]/95 px-5 pb-6 pt-3 backdrop-blur-xl lg:hidden">
          <nav className="flex flex-col" aria-label="Mobile">
            {NAV_ITEMS.map((item, i) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  cn(
                    "flex items-center justify-between border-b border-white/[0.06] py-3.5 text-lg font-medium tracking-tight",
                    isActive ? "text-white" : "text-white/60",
                  )
                }
              >
                {item.label}
                <span className="font-mono text-[10px] text-white/30">
                  0{i + 1}
                </span>
              </NavLink>
            ))}
            <div className="mt-5 flex items-center gap-3">
              <Globe className="size-4 text-white/35" />
              <select
                aria-label="Language"
                value={language}
                onChange={(e) => handleLanguage(e.target.value)}
                className="h-9 flex-1 rounded-[4px] border border-white/10 bg-transparent px-2 font-mono text-xs text-white/70 outline-none [&>option]:bg-[#0b0b12] [&>option]:text-white"
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-3 flex gap-2">
              {isAuthenticated ? (
                <>
                  <Button
                    variant="outline"
                    className="flex-1 border-white/15 bg-transparent text-white hover:bg-white/10 hover:text-white"
                    onClick={() => navigate("/profile")}
                  >
                    Profile
                  </Button>
                  <Button
                    className="flex-1 bg-white text-[#050508] hover:bg-white/90"
                    onClick={() => navigate("/recommend")}
                  >
                    Ask AI ↗
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="outline"
                    className="flex-1 border-white/15 bg-transparent text-white hover:bg-white/10 hover:text-white"
                    onClick={() => navigate("/auth")}
                  >
                    Sign In
                  </Button>
                  <Button
                    className="flex-1 bg-white text-[#050508] hover:bg-white/90"
                    onClick={() => navigate("/auth")}
                  >
                    Get Started
                  </Button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
