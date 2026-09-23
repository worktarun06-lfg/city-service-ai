import { type CityService } from "@/data/services";
import { isServiceSaved, toggleSavedService } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { ArrowUpRight, BookMarked } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";

export function ServiceCard({ service }: { service: CityService }) {
  const navigate = useNavigate();
  const [saved, setSaved] = useState(() => isServiceSaved(service.id));

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nowSaved = toggleSavedService(service.id, service.name);
    setSaved(nowSaved);
    toast[nowSaved ? "success" : "info"](
      nowSaved ? "Service saved" : "Removed from saved",
      { description: service.name },
    );
  };

  const open = () => navigate(`/services/${service.id}`);

  return (
    <div
      className="group relative flex cursor-pointer flex-col overflow-hidden border border-white/[0.08] bg-[#0b0b12]/70 p-5 transition-all duration-300 hover:border-[#6366f1]/50 hover:bg-[#6366f1]/[0.04] hover:shadow-[0_0_50px_rgba(99,102,241,0.12)]"
      onClick={open}
      role="link"
      tabIndex={0}
      data-cursor="view"
      onKeyDown={(e) => {
        if (e.key === "Enter") open();
      }}
    >
      {/* hover wash */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-[#6366f1]/[0.08] to-transparent transition-transform duration-500 ease-out group-hover:scale-x-100"
      />
      <div className="relative flex items-start justify-between gap-3">
        <span className="grid size-11 shrink-0 place-items-center border border-white/10 bg-white/[0.04] text-[#a5b4fc] transition-colors group-hover:border-[#6366f1]/50">
          <service.icon className="size-5" />
        </span>
        <button
          aria-label={saved ? "Remove from saved" : "Save service"}
          onClick={handleSave}
          className="rounded-[4px] p-1.5 text-white/35 transition-colors hover:bg-white/5 hover:text-[#a5b4fc]"
        >
          <BookMarked className={cn("size-4.5", saved && "fill-[#a5b4fc] text-[#a5b4fc]")} />
        </button>
      </div>

      <h3 className="relative mt-4 text-[15px] font-semibold leading-snug tracking-tight text-white">
        {service.name}
      </h3>
      <p className="relative mt-1.5 line-clamp-2 text-sm font-light leading-relaxed text-white/45">
        {service.description}
      </p>

      <div className="relative mt-3 flex flex-wrap gap-1.5">
        <span className="border border-white/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white/40">
          {service.category}
        </span>
      </div>

      <div className="relative mt-auto pt-4">
        <p className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-white/35">
          {service.department}
        </p>
        <span className="mt-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#a5b4fc]">
          View details
          <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </div>
  );
}
