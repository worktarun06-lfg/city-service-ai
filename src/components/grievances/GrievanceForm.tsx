import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitGrievance, type Grievance } from "@/lib/storage";
import { AlertCircle, ImagePlus, Loader2, Send } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const GRIEVANCE_CATEGORIES = [
  "Roads",
  "Street lights",
  "Garbage",
  "Water supply",
  "Drainage",
  "Public transport",
  "Noise",
  "Parks",
  "Other civic issues",
] as const;

interface Errors {
  description?: string;
  category?: string;
  location?: string;
  contact?: string;
}

export function GrievanceForm({ onSuccess }: { onSuccess: (g: Grievance) => void }) {
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [contact, setContact] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const validate = (): boolean => {
    const next: Errors = {};
    if (description.trim().length < 15) {
      next.description = "Please describe the problem in at least 15 characters.";
    }
    if (!category) next.category = "Select the problem category.";
    if (location.trim().length < 5) {
      next.location = "Enter the location or nearest landmark.";
    }
    if (!/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(contact.trim()) && !/^\+?[\d\s-]{8,}$/.test(contact.trim())) {
      next.contact = "Enter a valid email or phone number.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix the highlighted fields.");
      return;
    }
    setSubmitting(true);
    // Simulate network latency for a realistic feel
    setTimeout(() => {
      const grievance = submitGrievance({
        category,
        description: description.trim(),
        location: location.trim(),
        contact: contact.trim(),
      });
      setSubmitting(false);
      onSuccess(grievance);
    }, 900);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {/* Description */}
      <div>
        <Label htmlFor="grv-description" className="text-sm font-medium">
          Problem description <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="grv-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the problem in your own words. E.g. 'Garbage has not been collected from Green Park for three days and it is starting to smell.'"
          rows={4}
          className={cn("mt-1.5", errors.description && "border-destructive")}
          aria-invalid={Boolean(errors.description)}
        />
        {errors.description ? (
          <p className="mt-1 flex items-center gap-1 text-xs text-destructive">
            <AlertCircle className="size-3" /> {errors.description}
          </p>
        ) : (
          <p className="mt-1 text-xs text-muted-foreground">
            {description.trim().length}/15 characters minimum — be specific so the
            right team is dispatched.
          </p>
        )}
      </div>

      {/* Category */}
      <div>
        <Label className="text-sm font-medium">
          Category <span className="text-destructive">*</span>
        </Label>
        <div className="mt-2 flex flex-wrap gap-2">
          {GRIEVANCE_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all",
                category === c
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border bg-card text-foreground/80 hover:border-primary/40 hover:text-primary",
              )}
            >
              {c}
            </button>
          ))}
        </div>
        {errors.category && (
          <p className="mt-1.5 flex items-center gap-1 text-xs text-destructive">
            <AlertCircle className="size-3" /> {errors.category}
          </p>
        )}
      </div>

      {/* Location + Contact */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="grv-location" className="text-sm font-medium">
            Location <span className="text-destructive">*</span>
          </Label>
          <Input
            id="grv-location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Ward 12, near Green Park gate"
            className={cn("mt-1.5", errors.location && "border-destructive")}
            aria-invalid={Boolean(errors.location)}
          />
          {errors.location && (
            <p className="mt-1 flex items-center gap-1 text-xs text-destructive">
              <AlertCircle className="size-3" /> {errors.location}
            </p>
          )}
        </div>
        <div>
          <Label htmlFor="grv-contact" className="text-sm font-medium">
            Contact information <span className="text-destructive">*</span>
          </Label>
          <Input
            id="grv-contact"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="Email or phone for status updates"
            className={cn("mt-1.5", errors.contact && "border-destructive")}
            aria-invalid={Boolean(errors.contact)}
          />
          {errors.contact && (
            <p className="mt-1 flex items-center gap-1 text-xs text-destructive">
              <AlertCircle className="size-3" /> {errors.contact}
            </p>
          )}
        </div>
      </div>

      {/* Image upload */}
      <div>
        <Label className="text-sm font-medium">Photo (optional)</Label>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f && f.size > 5 * 1024 * 1024) {
              toast.error("Image must be under 5 MB.");
              return;
            }
            setPhoto(f ?? null);
          }}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className={cn(
            "mt-1.5 flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/30 px-4 py-6 text-center transition-colors hover:border-primary/40 hover:bg-primary/[0.03]",
            photo && "border-solid border-emerald-300 bg-emerald-50",
          )}
        >
          <ImagePlus className="size-5 text-muted-foreground" />
          {photo ? (
            <span className="text-sm font-medium text-emerald-700">
              {photo.name} attached
            </span>
          ) : (
            <span className="text-sm text-muted-foreground">
              Click to attach a photo — speeds up field verification
            </span>
          )}
        </button>
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={submitting}
        className="gap-2 bg-gradient-to-r from-primary to-chart-2 shadow-sm"
      >
        {submitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Submitting…
          </>
        ) : (
          <>
            <Send className="size-4" />
            Submit Grievance
          </>
        )}
      </Button>
    </form>
  );
}
