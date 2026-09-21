import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { CityService } from "@/data/services";
import { isServiceSaved, toggleSavedService } from "@/lib/storage";
import { ArrowRight, BookMarked, MapPin } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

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
      className="group flex cursor-pointer flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
      onClick={open}
      role="link"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter") open();
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
          <service.icon className="size-5.5" />
        </span>
        <button
          aria-label={saved ? "Remove from saved" : "Save service"}
          onClick={handleSave}
          className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
        >
          <BookMarked className={cn("size-4.5", saved && "fill-primary text-primary")} />
        </button>
      </div>

      <h3 className="mt-3.5 text-[15px] font-semibold leading-snug tracking-tight">
        {service.name}
      </h3>
      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
        {service.description}
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <Badge variant="secondary" className="text-[11px]">
          {service.category}
        </Badge>
      </div>

      <div className="mt-auto pt-4">
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="size-3.5 shrink-0" />
          <span className="truncate">{service.department}</span>
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-3 w-full gap-1.5"
          onClick={(e) => {
            e.stopPropagation();
            open();
          }}
        >
          View Details
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Button>
      </div>
    </div>
  );
}
