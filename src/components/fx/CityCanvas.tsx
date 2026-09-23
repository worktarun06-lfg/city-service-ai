import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";

interface CityNode {
  id: string;
  label: string;
  category: string;
  services: number;
  /** position in a virtual 1000x600 design space, normalized */
  x: number;
  y: number;
  pulse: number;
}

const NODES: CityNode[] = [
  { id: "transport", label: "TRANSPORT", category: "Transport", services: 3, x: 0.18, y: 0.62, pulse: 0 },
  { id: "utilities", label: "UTILITIES", category: "Utilities", services: 3, x: 0.42, y: 0.78, pulse: 1.4 },
  { id: "health", label: "HEALTHCARE", category: "Health Services", services: 3, x: 0.78, y: 0.3, pulse: 2.2 },
  { id: "education", label: "EDUCATION", category: "Education", services: 3, x: 0.63, y: 0.68, pulse: 3.1 },
  { id: "government", label: "GOVERNMENT", category: "Identity & Certificates", services: 7, x: 0.36, y: 0.34, pulse: 4.0 },
  { id: "infrastructure", label: "INFRASTRUCTURE", category: "Roads & Infrastructure", services: 3, x: 0.85, y: 0.72, pulse: 5.2 },
  { id: "property", label: "PROPERTY & TAX", category: "Property & Housing", services: 4, x: 0.58, y: 0.2, pulse: 6.1 },
];

/** Road network — polylines connecting the nodes, drawn as glowing paths */
const ROADS: [number, number][] = [
  [0, 4], [4, 6], [6, 2], [2, 3], [3, 1], [1, 0], [4, 1], [3, 5], [2, 5], [6, 3],
];

interface Particle {
  x: number; y: number;
  vx: number; vy: number;
  size: number;
  hue: number;
  trail: { x: number; y: number }[];
}

const TRAIL_LENGTH = 14;

export function CityCanvas({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const mouse = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 });
  const [hovered, setHovered] = useState<CityNode | null>(null);
  const hoverRef = useRef<CityNode | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let W = 0;
    let H = 0;
    let dpr = 1;

    const particles: Particle[] = [];

    const spawn = () => {
      // Light trails travel along random road segments
      const [a, b] = ROADS[Math.floor(Math.random() * ROADS.length)];
      const na = NODES[a];
      const nb = NODES[b];
      const p: Particle = {
        x: na.x, y: na.y,
        vx: (nb.x - na.x) / 260, vy: (nb.y - na.y) / 260,
        size: 1.2 + Math.random() * 1.4,
        hue: Math.random() > 0.7 ? 265 : 217,
        trail: [],
      };
      // slight perpendicular offset so trails don't overlap perfectly
      const px = -(nb.y - na.y), py = nb.x - na.x;
      const len = Math.hypot(px, py) || 1;
      const off = (Math.random() - 0.5) * 0.015;
      p.x += (px / len) * off;
      p.y += (py / len) * off;
      particles.push(p);
      if (particles.length > 14) particles.shift();
    };

    for (let i = 0; i < 8; i++) spawn();

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = wrap.clientWidth;
      H = wrap.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const toScreen = (nx: number, ny: number) => {
      // Parallax: nodes drift subtly with the cursor
      const px = (mouse.current.x - 0.5) * 18;
      const py = (mouse.current.y - 0.5) * 12;
      return { sx: nx * W + px, sy: ny * H + py };
    };

    const draw = (t: number) => {
      mouse.current.x += (mouse.current.tx - mouse.current.x) * 0.04;
      mouse.current.y += (mouse.current.ty - mouse.current.y) * 0.04;

      ctx.clearRect(0, 0, W, H);

      // --- faint grid ---
      ctx.strokeStyle = "rgba(148,163,255,0.045)";
      ctx.lineWidth = 1;
      const grid = 72;
      const gx0 = ((mouse.current.x - 0.5) * 14) % grid;
      const gy0 = ((mouse.current.y - 0.5) * 10) % grid;
      ctx.beginPath();
      for (let x = gx0; x < W; x += grid) {
        ctx.moveTo(x, 0); ctx.lineTo(x, H);
      }
      for (let y = gy0; y < H; y += grid) {
        ctx.moveTo(0, y); ctx.lineTo(W, y);
      }
      ctx.stroke();

      const pts = NODES.map((n) => toScreen(n.x, n.y));

      // --- roads ---
      for (const [a, b] of ROADS) {
        const pa = pts[a];
        const pb = pts[b];
        const grad = ctx.createLinearGradient(pa.sx, pa.sy, pb.sx, pb.sy);
        grad.addColorStop(0, "rgba(99,140,255,0.14)");
        grad.addColorStop(0.5, "rgba(139,120,255,0.22)");
        grad.addColorStop(1, "rgba(99,140,255,0.14)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(pa.sx, pa.sy);
        ctx.lineTo(pb.sx, pb.sy);
        ctx.stroke();
      }

      // --- light-trail particles ---
      if (!reduced) {
        if (t % 900 < 16 && Math.random() > 0.5) spawn();
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > TRAIL_LENGTH) p.trail.shift();

          const done =
            p.x < -0.05 || p.x > 1.05 || p.y < -0.05 || p.y > 1.05 ||
            (Math.hypot(p.vx, p.vy) > 0 && false);
          if (done) {
            particles.splice(i, 1);
            continue;
          }

          // draw trail
          for (let j = 1; j < p.trail.length; j++) {
            const a = p.trail[j - 1];
            const b = p.trail[j];
            const sa = toScreen(a.x, a.y);
            const sb = toScreen(b.x, b.y);
            const alpha = (j / p.trail.length) * 0.55;
            ctx.strokeStyle = `hsla(${p.hue}, 100%, 72%, ${alpha})`;
            ctx.lineWidth = p.size * (j / p.trail.length) * 1.6;
            ctx.beginPath();
            ctx.moveTo(sa.sx, sa.sy);
            ctx.lineTo(sb.sx, sb.sy);
            ctx.stroke();
          }
          const head = toScreen(p.x, p.y);
          ctx.fillStyle = `hsla(${p.hue}, 100%, 80%, 0.9)`;
          ctx.beginPath();
          ctx.arc(head.sx, head.sy, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // --- nodes ---
      for (let i = 0; i < NODES.length; i++) {
        const n = NODES[i];
        const { sx, sy } = pts[i];
        const isHover = hoverRef.current?.id === n.id;
        const breathe = reduced ? 0.8 : 0.75 + 0.25 * Math.sin(t / 900 + n.pulse);

        // glow
        const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, isHover ? 60 : 34);
        glow.addColorStop(0, isHover ? "rgba(139,120,255,0.5)" : "rgba(99,140,255,0.22)");
        glow.addColorStop(1, "rgba(99,140,255,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(sx, sy, isHover ? 60 : 34, 0, Math.PI * 2);
        ctx.fill();

        // core
        ctx.fillStyle = isHover
          ? "rgba(224,231,255,0.98)"
          : `rgba(147,175,255,${0.55 + breathe * 0.35})`;
        ctx.beginPath();
        ctx.arc(sx, sy, isHover ? 5 : 3, 0, Math.PI * 2);
        ctx.fill();

        // ring
        ctx.strokeStyle = isHover
          ? "rgba(160,140,255,0.9)"
          : "rgba(120,150,255,0.28)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(sx, sy, isHover ? 11 : 8 + Math.sin(t / 700 + n.pulse) * 1.5, 0, Math.PI * 2);
        ctx.stroke();

        // tiny label
        ctx.font = "9px ui-monospace, SFMono-Regular, monospace";
        ctx.fillStyle = isHover ? "rgba(200,208,255,0.9)" : "rgba(150,165,220,0.4)";
        ctx.textAlign = "center";
        ctx.fillText(n.label, sx, sy - 16);
      }

      if (!reduced) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    const onMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      mouse.current.tx = (e.clientX - rect.left) / rect.width;
      mouse.current.ty = (e.clientY - rect.top) / rect.height;

      // hover detection
      const nx = mouse.current.tx;
      const ny = mouse.current.ty;
      let found: CityNode | null = null;
      for (const n of NODES) {
        if (Math.hypot(n.x - nx, n.y - ny * (H / Math.max(W, 1))) < 0.045) {
          found = n;
          break;
        }
      }
      // simpler distance in screen space
      if (!found) {
        const cx = e.clientX - rect.left;
        const cy = e.clientY - rect.top;
        for (const n of NODES) {
          const { sx, sy } = toScreen(n.x, n.y);
          if (Math.hypot(sx - cx, sy - cy) < 26) {
            found = n;
            break;
          }
        }
      }
      if (found !== hoverRef.current) {
        hoverRef.current = found;
        setHovered(found);
        canvas.style.cursor = found ? "pointer" : "default";
      }
    };
    wrap.addEventListener("pointermove", onMove);

    const onLeave = () => {
      hoverRef.current = null;
      setHovered(null);
      mouse.current.tx = 0.5;
      mouse.current.ty = 0.5;
    };
    wrap.addEventListener("pointerleave", onLeave);

    const onClick = () => {
      if (hoverRef.current) {
        navigate(`/services?category=${encodeURIComponent(hoverRef.current.category)}`);
      }
    };
    wrap.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
      wrap.removeEventListener("click", onClick);
    };
  }, [navigate]);

  return (
    <div ref={wrapRef} className={`relative ${className ?? ""}`}>
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0" />
      {hovered && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+18px)] whitespace-nowrap rounded-md border border-white/10 bg-black/80 px-3 py-2 text-center backdrop-blur-md"
          style={{
            left: `${hovered.x * 100}%`,
            top: `${hovered.y * 100}%`,
          }}
        >
          <p className="font-mono text-[10px] tracking-[0.2em] text-[#a5b4fc]">
            {hovered.label}
          </p>
          <p className="mt-0.5 text-xs text-white/80">
            {hovered.services} services available
          </p>
        </div>
      )}
    </div>
  );
}
