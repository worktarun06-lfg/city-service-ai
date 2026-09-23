import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Scroll-triggered entrance. Fades + rises (or blurs in) when in view. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  blur = false,
  className,
  once = true,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  blur?: boolean;
  className?: string;
  once?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once, margin: "-12% 0px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y, filter: blur ? "blur(10px)" : undefined }}
      animate={
        inView
          ? { opacity: 1, y: 0, filter: blur ? "blur(0px)" : undefined }
          : undefined
      }
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Splits text into words and staggers them in. Use for editorial headlines. */
export function RevealWords({
  text,
  className,
  delay = 0,
  stagger = 0.06,
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const words = text.split(" ");
  return (
    <span ref={ref} className={cn("inline-block", className)}>
      {words.map((w, i) => (
        <span key={`${w}-${i}`} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: "110%" }}
            animate={inView ? { y: 0 } : undefined}
            transition={{
              duration: 0.65,
              delay: delay + i * stagger,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {w}
            {i < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/** Counts up to `value` when scrolled into view. Respects reduced motion. */
export function CountUp({
  value,
  className,
  duration = 1.4,
  suffix = "",
  pad = 0,
}: {
  value: number;
  className?: string;
  duration?: number;
  suffix?: string;
  pad?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { duration: duration * 1000, bounce: 0 });
  const rounded = useTransform(spring, (v) => {
    const n = Math.round(v);
    return pad > 0 ? String(n).padStart(pad, "0") : String(n);
  });

  useEffect(() => {
    if (inView) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        mv.set(value);
      } else {
        mv.set(0);
        const t = setTimeout(() => mv.set(value), 60);
        return () => clearTimeout(t);
      }
    }
  }, [inView, value, mv]);

  return (
    <span ref={ref} className={className}>
      <motion.span>{rounded}</motion.span>
      {suffix}
    </span>
  );
}

/** Small uppercase technical metadata label, e.g. "AI ENGINE — READY". */
export function MetaLabel({
  children,
  className,
  status,
}: {
  children: ReactNode;
  className?: string;
  status?: "online" | "ready";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-white/45",
        className,
      )}
    >
      {status && (
        <span className="relative flex size-1.5">
          <span
            className={cn(
              "absolute inline-flex size-full animate-ping rounded-full opacity-60",
              status === "online" ? "bg-emerald-400" : "bg-indigo-400",
            )}
          />
          <span
            className={cn(
              "relative inline-flex size-1.5 rounded-full",
              status === "online" ? "bg-emerald-400" : "bg-indigo-400",
            )}
          />
        </span>
      )}
      {children}
    </span>
  );
}
