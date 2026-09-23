import { motion } from "framer-motion";
import { MetaLabel } from "@/components/fx/Reveal";
import { Link } from "react-router";

export default function NotFound() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="flex min-h-screen flex-col bg-[#050508] text-white"
    >
      {/* Main content */}
      <div className="flex flex-1 flex-col items-center justify-center px-5">
        <div className="relative mx-auto max-w-3xl text-center">
          <MetaLabel className="justify-center">
            Error 404 · Route not found
          </MetaLabel>
          <h1 className="mt-6 bg-gradient-to-b from-white/25 to-transparent bg-clip-text text-[clamp(6rem,22vw,16rem)] font-bold leading-none tracking-tight text-transparent">
            404
          </h1>
          <p className="mt-2 text-xl font-light text-white/70">
            This route isn't on the city map.
          </p>
          <p className="mx-auto mt-3 max-w-md text-sm font-light leading-relaxed text-white/40">
            The page you're looking for doesn't exist or was moved. Head back
            home, or ask the AI to find what you need.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="rounded-[4px] bg-white px-6 py-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[#050508] transition-opacity hover:opacity-90"
            >
              Back home
            </Link>
            <Link
              to="/recommend"
              className="rounded-[4px] border border-white/15 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.16em] text-white/70 transition-colors hover:border-[#6366f1]/60 hover:text-white"
            >
              Ask the AI ↗
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
