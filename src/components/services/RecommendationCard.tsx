import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { Recommendation } from "@/lib/recommend";
import { addViewedService, isServiceSaved, toggleSavedService } from "@/lib/storage";
import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  CircleDollarSign,
  Clock,
  FileText,
  ListOrdered,
  MapPin,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function RecommendationCard({
  rec,
  rank,
}: {
  rec: Recommendation;
  rank: number;
}) {
  const { service, relevance, reason, matchedTerms } = rec;
  const navigate = useNavigate();
  const [saved, setSaved] = useState(() => isServiceSaved(service.id));

  const handleSave = () => {
    const nowSaved = toggleSavedService(service.id, service.name);
    setSaved(nowSaved);
    toast[nowSaved ? "success" : "info"](
      nowSaved ? "Service saved" : "Removed from saved",
      { description: service.name },
    );
  };

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md",
        rank === 1 && "ring-1 ring-primary/30",
      )}
    >
      {/* AI Recommended ribbon */}
      <div className="flex items-center justify-between border-b border-border/60 bg-gradient-to-r from-primary/[0.06] to-chart-2/[0.06] px-5 py-3">
        <div className="flex items-center gap-2">
          <Badge className="gap-1 bg-gradient-to-r from-primary to-chart-2 text-white">
            <Sparkles className="size-3" />
            AI Recommended
          </Badge>
          {rank === 1 && (
            <Badge variant="outline" className="border-primary/30 text-primary">
              Best match
            </Badge>
          )}
        </div>
        <span className="text-xs font-medium text-muted-foreground">
          Match #{rank}
        </span>
      </div>

      <div className="p-5">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <service.icon className="size-6" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h3 className="text-lg font-semibold tracking-tight">
                {service.name}
              </h3>
              <div className="flex items-center gap-2">
                <div className="w-24">
                  <Progress value={relevance} className="h-1.5" />
                </div>
                <span className="text-sm font-semibold text-primary">
                  {relevance}% match
                </span>
              </div>
            </div>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="size-3.5 shrink-0" />
              {service.department}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-foreground/80">
              {service.description}
            </p>
          </div>
        </div>

        {/* Quick facts */}
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border/60 bg-muted/40 p-3">
            <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <FileText className="size-3.5 text-primary" />
              Documents
            </p>
            <p className="mt-1 text-sm font-medium">
              {service.documents.length} required
            </p>
          </div>
          <div className="rounded-xl border border-border/60 bg-muted/40 p-3">
            <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <ListOrdered className="size-3.5 text-primary" />
              Process
            </p>
            <p className="mt-1 text-sm font-medium">
              {service.steps.length} steps
            </p>
          </div>
          <div className="rounded-xl border border-border/60 bg-muted/40 p-3">
            <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Clock className="size-3.5 text-primary" />
              Timeline
            </p>
            <p className="mt-1 text-sm font-medium">{service.processingTime}</p>
          </div>
        </div>

        {/* Document chips */}
        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Required documents
          </p>
          <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
            {service.documents.slice(0, 4).map((doc) => (
              <li
                key={doc}
                className="flex items-start gap-1.5 text-sm text-foreground/85"
              >
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                {doc}
              </li>
            ))}
          </ul>
        </div>

        {/* Meta row */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="gap-1">
            <CircleDollarSign className="size-3" />
            {service.fees}
          </Badge>
          <Badge variant="secondary" className="gap-1">
            <Clock className="size-3" />
            {service.processingTime}
          </Badge>
          <Badge
            variant="secondary"
            className="gap-1 capitalize"
          >
            {service.availability === "both"
              ? "Online & Offline"
              : `${service.availability} only`}
          </Badge>
        </div>

        {/* Why recommended */}
        <div className="mt-4 rounded-xl border border-primary/20 bg-primary/[0.04] p-3.5">
          <p className="flex items-start gap-2 text-sm leading-relaxed text-foreground/85">
            <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <span className="font-semibold text-primary">
                Why was this recommended?
              </span>{" "}
              {reason}
            </span>
          </p>
          {matchedTerms.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5 pl-6">
              {matchedTerms.map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-wrap gap-2">
          <Button
            className="flex-1 gap-1.5 bg-gradient-to-r from-primary to-chart-2 sm:flex-none"
            onClick={() => {
              addViewedService(service.name, service.id);
              navigate(`/services/${service.id}`);
            }}
          >
            View Details
            <ArrowRight className="size-4" />
          </Button>
          <Button
            variant="outline"
            className="flex-1 gap-1.5 sm:flex-none"
            onClick={() => {
              addViewedService(service.name, service.id);
              navigate(`/recommend?apply=${service.id}`);
            }}
          >
            Start Application
          </Button>
          <Button
            variant="ghost"
            className="gap-1.5"
            onClick={handleSave}
          >
            <BookMarked
              className={cn("size-4", saved && "fill-primary text-primary")}
            />
            {saved ? "Saved" : "Save"}
          </Button>
        </div>
      </div>
    </div>
  );
}
