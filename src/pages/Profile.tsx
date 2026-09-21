import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CATEGORIES, CATEGORY_ICONS } from "@/data/services";
import { DEFAULT_PREFS, KEYS, useLocalStorage, type UserPreferences } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import {
  Bell,
  Building2,
  CheckCircle2,
  Heart,
  Languages,
  MapPin,
  Save,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";

const LANGUAGES = ["English", "हिन्दी", "मराठी", "தமிழ்", "తెలుగు", "বাংলা"];

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [prefs, setPrefs] = useLocalStorage<UserPreferences>(KEYS.prefs, DEFAULT_PREFS);
  const [city, setCity] = useState(prefs.city);
  const [language, setLanguage] = useState(prefs.language);
  const [interests, setInterests] = useState<string[]>(prefs.interests);

  const toggleInterest = (c: string) => {
    setInterests((prev) =>
      prev.includes(c) ? prev.filter((i) => i !== c) : [...prev, c],
    );
  };

  const handleSave = () => {
    setPrefs((prev) => ({ ...prev, city, language, interests }));
    toast.success("Preferences saved", {
      description: "Recommendations and your dashboard now reflect these settings.",
    });
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <div>
        <p className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
          <Sparkles className="size-4" />
          Personalization
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
          Profile & Preferences
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Tell CityAssist AI where you live and what matters to you — these
          settings drive "Recommended for you" across the platform.
          {user?.email ? ` Signed in as ${user.email}.` : ""}
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-6">
        {/* Location & language */}
        <section className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
            <MapPin className="size-5 text-primary" />
            Location & Language
          </h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="pref-city">City / Location</Label>
              <Input
                id="pref-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Pune"
                className="mt-1.5"
              />
              <p className="mt-1.5 text-xs text-muted-foreground">
                Used to prioritize local services and offices.
              </p>
            </div>
            <div>
              <Label>Preferred language</Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="mt-1.5 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LANGUAGES.map((l) => (
                    <SelectItem key={l} value={l}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
                <Languages className="size-3" />
                AI responses will prefer this language.
              </p>
            </div>
          </div>
        </section>

        {/* Interests */}
        <section className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
            <Heart className="size-5 text-primary" />
            Service interests
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Pick the categories you use most — recommendations lead with these.
          </p>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {CATEGORIES.map((c) => {
              const Icon = CATEGORY_ICONS[c];
              const active = interests.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleInterest(c)}
                  aria-pressed={active}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all",
                    active
                      ? "border-primary bg-primary/[0.06] shadow-sm"
                      : "border-border/70 bg-background hover:border-primary/40",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-lg",
                      active ? "bg-primary text-white" : "bg-primary/10 text-primary",
                    )}
                  >
                    <Icon className="size-4.5" />
                  </span>
                  <span className="min-w-0 flex-1 text-sm font-medium">{c}</span>
                  {active && <CheckCircle2 className="size-4.5 shrink-0 text-primary" />}
                </button>
              );
            })}
          </div>
        </section>

        {/* Notifications */}
        <section className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
            <Bell className="size-5 text-primary" />
            Notification preferences
          </h2>
          <div className="mt-4 flex flex-col gap-4">
            {(
              [
                { key: "notifyEmail", label: "Email updates", desc: "Status changes and receipts by email" },
                { key: "notifySms", label: "SMS alerts", desc: "Grievance status by text message" },
                { key: "notifyPush", label: "Push notifications", desc: "Reminders for renewals and payments" },
              ] as const
            ).map((n) => (
              <div
                key={n.key}
                className="flex items-center justify-between gap-4 rounded-xl border border-border/60 p-4"
              >
                <div>
                  <p className="text-sm font-medium">{n.label}</p>
                  <p className="text-xs text-muted-foreground">{n.desc}</p>
                </div>
                <Switch
                  checked={prefs[n.key]}
                  onCheckedChange={(checked) =>
                    setPrefs((prev) => ({ ...prev, [n.key]: checked }))
                  }
                  aria-label={n.label}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Save */}
        <div className="flex flex-wrap items-center gap-3">
          <Button
            size="lg"
            className="gap-2 bg-gradient-to-r from-primary to-chart-2"
            onClick={handleSave}
          >
            <Save className="size-4" />
            Save preferences
          </Button>
          <Button size="lg" variant="outline" onClick={() => navigate("/dashboard")}>
            <Building2 className="size-4" />
            Back to dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
