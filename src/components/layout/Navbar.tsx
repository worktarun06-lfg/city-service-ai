import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import {
  Globe,
  LayoutDashboard,
  Landmark,
  Menu,
  Shield,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { toast } from "sonner";

const LANGUAGES = ["English", "हिन्दी", "मराठी", "தமிழ்", "తెలుగు", "বাংলা"];
const LANG_KEY = "cityassist:chatLanguage";

const NAV_ITEMS = [
  { to: "/", label: "Home" },
  { to: "/recommend", label: "Find a Service" },
  { to: "/services", label: "Services" },
  { to: "/grievances", label: "Grievances" },
  { to: "/about", label: "How It Works" },
  { to: "/about#about", label: "About" },
];

function readLanguage(): string {
  try {
    return window.localStorage.getItem(LANG_KEY) ?? "English";
  } catch {
    return "English";
  }
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState<string>(() =>
    typeof window === "undefined" ? "English" : readLanguage(),
  );
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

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

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? "text-primary"
        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
    }`;

  return (
    <header className="glass-panel sticky top-0 z-40 border-b border-border/70">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-chart-2 text-white shadow-sm">
            <Landmark className="size-5" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[15px] font-bold tracking-tight">
              CityAssist <span className="text-primary">AI</span>
            </span>
            <span className="text-[10px] font-medium tracking-wide text-muted-foreground">
              Citizen Services Platform
            </span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-0.5 lg:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              className={navLinkClass}
              end={item.to === "/"}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <div className="dropdown-trigger hidden items-center gap-1.5 md:flex">
            <Globe className="size-4 text-muted-foreground" />
            <select
              aria-label="Language"
              value={language}
              onChange={(e) => handleLanguage(e.target.value)}
              className="h-9 cursor-pointer rounded-md border border-border bg-background px-2 text-sm font-medium text-foreground outline-none transition-colors hover:border-primary/40"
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
              <Button
                variant="ghost"
                size="sm"
                className="hidden gap-1.5 sm:inline-flex"
                onClick={() => navigate("/dashboard")}
              >
                <LayoutDashboard className="size-4" />
                Dashboard
              </Button>
              <Button size="sm" className="gap-1.5" onClick={() => navigate("/profile")}>
                <Sparkles className="size-4" />
                {user?.name?.split(" ")[0] ?? "Profile"}
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="hidden sm:inline-flex"
                onClick={() => navigate("/auth")}
              >
                Sign In
              </Button>
              <Button
                size="sm"
                className="hidden gap-1.5 bg-gradient-to-r from-primary to-chart-2 shadow-sm hover:opacity-90 sm:inline-flex"
                onClick={() => navigate("/auth")}
              >
                Get Started
              </Button>
            </>
          )}

          {/* Mobile menu toggle */}
          <button
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
            className="flex size-9 items-center justify-center rounded-md border border-border text-foreground lg:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-border/70 bg-background/95 px-4 py-3 lg:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? "bg-accent text-primary"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 flex items-center gap-2 border-t border-border/70 pt-3">
              <Globe className="size-4 text-muted-foreground" />
              <select
                aria-label="Language"
                value={language}
                onChange={(e) => handleLanguage(e.target.value)}
                className="h-9 flex-1 rounded-md border border-border bg-background px-2 text-sm"
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-2 flex gap-2">
              {isAuthenticated ? (
                <>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => navigate("/dashboard")}
                  >
                    Dashboard
                  </Button>
                  <Button className="flex-1" onClick={() => navigate("/profile")}>
                    Profile
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => navigate("/auth")}
                  >
                    Sign In
                  </Button>
                  <Button
                    className="flex-1 bg-gradient-to-r from-primary to-chart-2"
                    onClick={() => navigate("/auth")}
                  >
                    Get Started
                  </Button>
                </>
              )}
            </div>
            <Badge variant="secondary" className="mt-3 w-fit gap-1">
              <Shield className="size-3" />
              Official citizen-services pilot
            </Badge>
          </nav>
        </div>
      )}
    </header>
  );
}
