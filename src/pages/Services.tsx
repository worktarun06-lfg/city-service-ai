import { Input } from "@/components/ui/input";
import { ServiceCard } from "@/components/services/ServiceCard";
import {
  CATEGORIES,
  CATEGORY_ICONS,
  SERVICES,
} from "@/data/services";
import { readStorage, DEFAULT_PREFS, KEYS } from "@/lib/storage";
import { cn } from "@/lib/utils";
import {
  Flame,
  LayoutGrid,
  MapPin,
  Search,
  SearchX,
  SlidersHorizontal,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getPopularServices } from "@/data/services";

const CITIES = ["All cities", "Pune", "Mumbai", "Nagpur", "Nashik", "Thane"];

export default function Services() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [city, setCity] = useState<string>(
    () => readStorage(KEYS.prefs, DEFAULT_PREFS).city || "All cities",
  );
  const [showAll, setShowAll] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SERVICES.filter((s) => {
      if (category && s.category !== category) return false;
      if (q) {
        const haystack = `${s.name} ${s.description} ${s.keywords.join(" ")} ${s.department}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [search, category]);

  const visible = showAll ? filtered : filtered.slice(0, 12);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="max-w-2xl">
        <Badge variant="outline" className="gap-1.5 border-primary/25 bg-primary/5 text-primary">
          <LayoutGrid className="size-3.5" />
          Services Directory
        </Badge>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Browse all city services
        </h1>
        <p className="mt-3 text-muted-foreground">
          {SERVICES.length} services across {CATEGORIES.length} categories —
          search, filter, and open any service for full details.
        </p>
      </div>

      {/* Search + filters */}
      <div className="mt-8 flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search services, e.g. 'birth certificate' or 'pothole'…"
              className="h-11 pl-10"
              aria-label="Search services"
            />
          </div>
          <div className="relative sm:w-48">
            <MapPin className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              aria-label="Filter by city"
              className="h-11 w-full cursor-pointer rounded-md border border-border bg-card pl-10 pr-3 text-sm font-medium outline-none transition-colors hover:border-primary/40"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category chips */}
        <div className="flex items-start gap-2">
          <SlidersHorizontal className="mt-2 size-4 shrink-0 text-muted-foreground" />
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setCategory(null)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all",
                category === null
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground/80 hover:border-primary/40 hover:text-primary",
              )}
            >
              All
            </button>
            {CATEGORIES.map((c) => {
              const Icon = CATEGORY_ICONS[c];
              return (
                <button
                  key={c}
                  onClick={() => setCategory(category === c ? null : c)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all",
                    category === c
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground/80 hover:border-primary/40 hover:text-primary",
                  )}
                >
                  {Icon && <Icon className="size-3.5" />}
                  {c}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="mt-8">
        <p className="text-sm text-muted-foreground">
          Showing {visible.length} of {filtered.length} services
          {category ? ` in ${category}` : ""}
        </p>

        {filtered.length === 0 ? (
          <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <SearchX className="size-7" />
            </span>
            <h3 className="mt-4 text-lg font-semibold">No services found</h3>
            <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
              Try a different keyword or clear the category filter — or describe
              your need on the AI recommendation page.
            </p>
            <Button
              variant="outline"
              className="mt-5"
              onClick={() => {
                setSearch("");
                setCategory(null);
              }}
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visible.map((s) => (
                <ServiceCard key={s.id} service={s} />
              ))}
            </div>
            {filtered.length > 12 && (
              <div className="mt-8 flex justify-center">
                <Button variant="outline" onClick={() => setShowAll((v) => !v)}>
                  {showAll
                    ? "Show fewer"
                    : `Show all ${filtered.length} services`}
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Popular strip */}
      <section className="mt-14 border-t border-border/60 pt-10">
        <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
          <Flame className="size-5 text-primary" />
          Popular right now
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {getPopularServices().slice(0, 4).map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </div>
      </section>
    </div>
  );
}
