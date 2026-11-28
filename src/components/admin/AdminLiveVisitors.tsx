"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

type LiveStats = {
  liveVisitors: number;
  topPaths: { path: string; count: number }[];
  updatedAt: string;
};

const POLL_MS = 12_000;

export function AdminLiveVisitors() {
  const reduceMotion = useReducedMotion();
  const [stats, setStats] = useState<LiveStats | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch("/api/admin/analytics/live", { cache: "no-store" });
        if (!res.ok) throw new Error("failed");
        const data = (await res.json()) as LiveStats;
        if (!cancelled) {
          setStats(data);
          setError(false);
        }
      } catch {
        if (!cancelled) setError(true);
      }
    }

    void load();
    const id = window.setInterval(() => void load(), POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  const count = stats?.liveVisitors ?? 0;
  const live = count > 0;

  return (
    <motion.div
      className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 sm:block"
      initial={reduceMotion ? false : { opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      title={
        stats?.topPaths?.length
          ? stats.topPaths.map((p) => `${p.path} (${p.count})`).join(" · ")
          : "Storefront visitors active in the last minute"
      }
    >
      <div
        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs shadow-sm ${
          live
            ? "border-[#b7e1cd] bg-[#eaf5f0] text-[#0d6b45]"
            : "border-[#e1e3e5] bg-[#f6f6f7] text-[#6d7175]"
        }`}
      >
        <span className="relative inline-flex size-2 shrink-0">
          <motion.span
            className={`absolute inset-0 rounded-full ${live ? "bg-[#0d6b45]" : "bg-[#8c9196]"}`}
            animate={
              reduceMotion || !live
                ? { opacity: 1, scale: 1 }
                : { opacity: [0.35, 0], scale: [1, 2.4] }
            }
            transition={
              live && !reduceMotion
                ? { duration: 1.6, repeat: Infinity, ease: "easeOut" }
                : undefined
            }
            aria-hidden
          />
          <motion.span
            className={`relative inline-flex size-2 rounded-full ${
              live ? "bg-[#0d6b45]" : "bg-[#8c9196]"
            }`}
            animate={
              reduceMotion || !live
                ? undefined
                : { scale: [1, 1.15, 1] }
            }
            transition={
              live && !reduceMotion
                ? { duration: 1.6, repeat: Infinity, ease: "easeInOut" }
                : undefined
            }
            aria-hidden
          />
        </span>

        <span className="font-medium tracking-wide">Live</span>

        <AnimatePresence mode="wait">
          <motion.span
            key={error ? "err" : String(count)}
            className="min-w-[1.25rem] tabular-nums font-semibold"
            initial={reduceMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.22 }}
          >
            {error ? "—" : count}
          </motion.span>
        </AnimatePresence>

        <span className="hidden text-[11px] opacity-80 md:inline">
          {error ? "visitors" : count === 1 ? "visitor" : "visitors"}
        </span>
      </div>
    </motion.div>
  );
}
