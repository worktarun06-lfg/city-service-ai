import {
  motion,
  useMotionValue,
  useSpring,
  AnimatePresence,
} from "framer-motion";
import { useEffect, useState } from "react";

type CursorMode = "default" | "link" | "view" | "ask";

/** Global custom cursor. Desktop only; disabled with prefers-reduced-motion. */
export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<CursorMode>("default");
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 550, damping: 45, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 550, damping: 45, mass: 0.6 });

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;
    setEnabled(true);

    const move = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);

      const el = e.target as HTMLElement | null;
      if (!el) return;
      const ask = el.closest("[data-cursor='ask']");
      const view = el.closest("[data-cursor='view']");
      const interactive = el.closest(
        "a, button, input, textarea, select, [role='button'], [role='link'], label, [tabindex]",
      );
      if (ask) setMode("ask");
      else if (view) setMode("view");
      else if (interactive) setMode("link");
      else setMode("default");
    };
    const down = () => setPressed(true);
    const up = () => setPressed(false);
    const leave = () => setVisible(false);

    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("mousedown", down);
    window.addEventListener("mouseup", up);
    document.documentElement.addEventListener("mouseleave", leave);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mousedown", down);
      window.removeEventListener("mouseup", up);
      document.documentElement.removeEventListener("mouseleave", leave);
    };
  }, [x, y]);

  if (!enabled) return null;

  const isLabel = mode === "view" || mode === "ask";
  const size = isLabel ? 64 : mode === "link" ? 44 : 12;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[200]"
      style={{ x: sx, y: sy }}
    >
      <motion.div
        className="flex items-center justify-center rounded-full"
        animate={{
          width: size,
          height: size,
          opacity: visible ? 1 : 0,
          scale: pressed ? 0.85 : 1,
          marginLeft: -size / 2,
          marginTop: -size / 2,
        }}
        transition={{ type: "spring", stiffness: 400, damping: 28 }}
        style={{
          background: isLabel
            ? "rgba(99, 102, 241, 0.92)"
            : "rgba(165, 180, 252, 0.9)",
          border: isLabel ? "1px solid rgba(255,255,255,0.25)" : "none",
          backdropFilter: isLabel ? "blur(4px)" : undefined,
          mixBlendMode: isLabel ? "normal" : "exclusion",
        }}
      >
        <AnimatePresence>
          {isLabel && (
            <motion.span
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.14 }}
              className="font-mono text-[10px] font-semibold tracking-[0.14em] text-white"
            >
              {mode === "view" ? "VIEW →" : "ASK AI"}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
