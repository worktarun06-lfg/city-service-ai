import { Input } from "@/components/ui/input";
import { ServiceCard } from "@/components/services/ServiceCard";
import {
  CATEGORIES,
  CATEGORY_ICONS,
  SERVICES,
  getPopularServices,
} from "@/data/services";
import { readStorage, DEFAULT_PREFS, KEYS } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { MetaLabel, Reveal } from "@/components/fx/Reveal";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Search,
  SearchX,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";

const CITIES = ["All cities", "Pune", "Mumbai", "Nagpur", "Nashik", "Thane"];

/** Short editorial blurbs per category (first sentence used). */
const CATEGORY_BLURBS: Record<string, string> = {
  "Identity & Certificates": "Birth, death, income, and domicile records — the paperwork backbone of city life.",
  "Property & Housing": "Ownership records, mutations, assessments, and every transaction your home requires.",
  "Transport": "Licences, registrations, and permits that keep the city moving.",
  "Utilities": "Water, sewerage, and electricity connections — plus the bills that follow them.",
  "Health Services": "Public health services, certificates, and clinic access for every ward.",
  "Education": "Admissions, scholarships, and transfers across public schools.",
  "Waste Management": "Collection, disposal, and the complaints system behind them.",
  "Roads & Infrastructure": "Potholes, streetlights, and the infrastructure repair pipeline.",
  "Taxes & Payments": "Property tax, professional tax, and every municipal payment.",
  "Licences & Permits": "Trade, building, and event permissions for businesses and residents.",
  "Social Welfare": "Pensions, subsidies, and entitlements for eligible residents.",
  "Public Safety": "Fire clearance, police verification, and emergency readiness.",
};

export default function Services() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | null>(searchParams.get("category"));
  const [city, setCity] = useState<string>(
    () => readStorage(KEYS.prefs, DEFAULT_PREFS).city || "All cities",
  );
  const [showAll, setShowAll] = useState(false);

  // Keep category in sync with ?category= (e.g. from the CityCanvas node click)
  useMemo(() => {
    const c = searchParams.get("category");
    if (c && c !== category) setCategory(c);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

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

  const goToCategory = (c: string) => {
    setCategory(c);
    setSearch("");
    setShowAll(false);
    setSearchParams({ category: c }, { replace: true });
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="pb-20 pt-24">
      {/* Header */}
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8">
        <MetaLabel>Index · Municipal services</MetaLabel>
        <h1 className="mt-4 max-w-4xl text-[clamp(2.6rem,7vw,6rem)] font-bold leading-[0.98] tracking-[-0.03em]">
          THE CATALOG.
        </h1>
        <p className="mt-4 max-w-xl text-base font-light leading-relaxed text-white/50 sm:text-lg">
          {SERVICES.length} services across {CATEGORIES.length} departments —
          search by keyword, or open a category to browse the full index.
        </p>
      </div>

      {/* Editorial category index */}
      <div className="mx-auto mt-14 w-full max-w-[1440px] px-5 sm:px-8">
        <MetaLabel>Categorized · Select to filter</MetaLabel>
        <div className="mt-4 border-t border-white/[0.08]">
          {CATEGORIES.map((c, i) => {
            const Icon = CATEGORY_ICONS[c];
            const count = SERVICES.filter((s) => s.category === c).length;
            const isActive = category === c;
            return (
              <Reveal key={c} delay={Math.min(i * 0.04, 0.3)} y={16}>
                <button
                  onClick={() => (isActive ? setCategory(null) : goToCategory(c))}
                  className={cn(
                    "group relative flex w-full items-center gap-4 overflow-hidden border-b border-white/[0.08] py-5 text-left transition-colors sm:gap-8 sm:py-6",
                    isActive && "bg-[#6366f1]/[0.06]",
                  )}
                  aria-pressed={isActive}
                >
                  {/* hover wash */}
                  <span
                    aria-hidden
                    className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-[#6366f1]/[0.12] to-transparent transition-transform duration-500 ease-out group-hover:scale-x-100"
                  />
                  <span
                    className={cn(
                      "relative w-12 shrink-0 font-mono text-sm sm:w-16 sm:text-base",
                      isActive ? "text-[#a5b4fc]" : "text-white/25 transition-colors group-hover:text-[#a5b4fc]",
                    )}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="relative min-w-0 flex-1">
                    <span
                      className={cn(
                        "block text-xl font-bold tracking-tight transition-transform duration-300 group-hover:translate-x-2 sm:text-3xl",
                        isActive && "text-[#a5b4fc]",
                      )}
                    >
                      {c.toUpperCase()}
                    </span>
                    <span className="mt-1 hidden max-w-xl truncate text-sm font-light text-white/40 md:block">
                      {CATEGORY_BLURBS[c] ?? `Services under ${c}.`}
                    </span>
                  </span>
                  <span className="relative hidden shrink-0 font-mono text-[10px] uppercase tracking-[0.18em] text-white/35 sm:block">
                    {count} services
                  </span>
                  <ArrowUpRight
                    className={cn(
                      "relative size-5 shrink-0 text-white/25 transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-white",
                      isActive && "text-[#a5b4fc]",
                    )}
                  />
                  {Icon && (
                    <Icon className="relative hidden size-5 shrink-0 text-white/20 transition-colors group-hover:text-[#a5b4fc] lg:block" />
                  )}
                </button>
              </Reveal>
            );
          })}
        </div>
      </div>

      {/* Catalog grid */}
      <div id="catalog" className="mx-auto mt-16 w-full max-w-[1440px] scroll-mt-24 px-5 sm:px-8">
        {/* Search + filters */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-white/35" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search services, e.g. 'birth certificate' or 'pothole'…"
                className="h-12 border-white/10 bg-white/[0.03] pl-11 text-white placeholder:text-white/30 focus-visible:border-[#6366f1]/50"
                aria-label="Search services"
              />
            </div>
            <div className="relative sm:w-52">
              <MapPin className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-white/35" />
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                aria-label="Filter by city"
                className="h-12 w-full cursor-pointer border border-white/10 bg-white/[0.03] pl-11 pr-3 text-sm text-white outline-none transition-colors hover:border-white/25 [&>option]:bg-[#0b0b12] [&>option]:text-white"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Active category chip + clear */}
          <div className="flex flex-wrap items-center gap-2">
            {category ? (
              <button
                onClick={() => {
                  setCategory(null);
                  setSearchParams({}, { replace: true });
                }}
                className="inline-flex items-center gap-2 border border-[#6366f1]/50 bg-[#6366f1]/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#a5b4fc] transition-colors hover:bg-[#6366f1]/20"
              >
                {category.toUpperCase()}
                <span className="text-[#a5b4fc]/60">✕</span>
              </button>
            ) : (
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/30">
                All categories
              </span>
            )}
            {(category || search) && (
              <button
                onClick={() => {
                  setSearch("");
                  setCategory(null);
                  setSearchParams({}, { replace: true });
                }}
                className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/35 underline-offset-4 transition-colors hover:text-white hover:underline"
              >
                Clear all
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        <div className="mt-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">
            Showing {visible.length} of {filtered.length}
            {category ? ` · ${category}` : ""}
          </p>

          {filtered.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center border border-dashed border-white/12 px-6 py-20 text-center">
              <SearchX className="size-8 text-white/25" />
              <h3 className="mt-4 text-lg font-semibold">No services found</h3>
              <p className="mt-1.5 max-w-sm text-sm font-light text-white/45">
                Try a different keyword or clear the filter — or describe your
                need to the AI service finder.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => {
                    setSearch("");
                    setCategory(null);
                    setSearchParams({}, { replace: true });
                  }}
                  className="border border-white/15 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white/70 transition-colors hover:border-white/40 hover:text-white"
                >
                  Clear filters
                </button>
                <button
                  onClick={() => navigate("/recommend")}
                  className="group inline-flex items-center gap-2 bg-[#6366f1] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#6366f1]/90"
                >
                  Ask the AI
                  <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                <AnimatePresence mode="popLayout">
                  {visible.map((s) => (
                    <ServiceCard key={s.id} service={s} />
                  ))}
                </AnimatePresence>
              </div>
              {filtered.length > 12 && (
                <div className="mt-10 flex justify-center">
                  <button
                    onClick={() => setShowAll((v) => !v)}
                    className="group inline-flex items-center gap-2 border border-white/15 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.16em] text-white/70 transition-all hover:border-[#6366f1]/60 hover:text-white"
                  >
                    {showAll ? "Show fewer" : `Show all ${filtered.length}`}
                    <ArrowRight
                      className={cn(
                        "size-3.5 transition-transform",
                        showAll ? "rotate-90" : "group-hover:translate-x-1",
                      )}
                    />
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Popular strip */}
        <section className="mt-20 border-t border-white/[0.08] pt-12">
          <MetaLabel>Index · Popular right now</MetaLabel>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {getPopularServices().slice(0, 4).map((s) => (
              <ServiceCard key={s.id} service={s} />
            ))}
          </div>
        </section>
      </div>

      {/* Grid-line backdrop */}
      <motion.div aria-hidden className="pointer-events-none fixed inset-0 -z-10" />
    </div>
  );
}
