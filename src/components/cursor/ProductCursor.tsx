"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { motion, useMotionValue, useReducedMotion } from "framer-motion";
import { usePathname, useSearchParams } from "next/navigation";
import { cursorForCategory, type BluCursor } from "@/lib/cursor/kind";

export type { BluCursor } from "@/lib/cursor/kind";
export { cursorForCategory } from "@/lib/cursor/kind";

const CursorMarkContext = createContext<{
  kind: BluCursor | null;
  setKind: (kind: BluCursor | null) => void;
} | null>(null);

export function CursorMarkProvider({ children }: { children: React.ReactNode }) {
  const [kind, setKind] = useState<BluCursor | null>(null);
  const value = useMemo(() => ({ kind, setKind }), [kind]);
  return <CursorMarkContext.Provider value={value}>{children}</CursorMarkContext.Provider>;
}

export function ProductCursorMark({ kind }: { kind: BluCursor | null }) {
  const setKind = useContext(CursorMarkContext)?.setKind;
  useEffect(() => {
    setKind?.(kind);
    return () => setKind?.(null);
  }, [kind, setKind]);
  return null;
}

function routeCursor(pathname: string, category: string | null): BluCursor | null {
  if (pathname === "/dehumidifiers" || pathname.startsWith("/dehumidifiers/")) return "air";
  if (pathname === "/water-systems" || pathname.startsWith("/water-systems/")) return "water";
  if (pathname === "/filters" || pathname.startsWith("/filters/")) return "water";
  if (pathname === "/shop") return cursorForCategory(category);
  return null;
}

export function ProductCursor() {
  const pathname = usePathname() || "";
  const params = useSearchParams();
  const marked = useContext(CursorMarkContext)?.kind ?? null;
  const [slideKind, setSlideKind] = useState<BluCursor | null>(null);
  const kind = marked ?? routeCursor(pathname, params.get("category")) ?? slideKind;
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (pathname !== "/") {
      setSlideKind(null);
      return;
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const mid = window.innerHeight * 0.5;
      const slides = document.querySelectorAll<HTMLElement>("[data-blu-slide]");
      let next: BluCursor | null = null;
      for (const slide of slides) {
        const rect = slide.getBoundingClientRect();
        if (rect.top <= mid && rect.bottom >= mid) {
          const value = slide.dataset.bluSlide;
          next = value === "air" || value === "water" ? value : null;
          break;
        }
      }
      setSlideKind((current) => (current === next ? current : next));
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setEnabled(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!kind || !enabled) {
      delete document.documentElement.dataset.bluCursor;
      setVisible(false);
      return;
    }

    document.documentElement.dataset.bluCursor = kind;
    let showing = false;

    const show = (next: boolean) => {
      if (showing === next) return;
      showing = next;
      setVisible(next);
    };

    const onMove = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
      const target = event.target instanceof Element ? event.target : null;
      const native = target?.closest(
        "a[href], button, summary, label, select, [role='button'], [role='link'], [role='tab'], [role='menuitem'], [role='option'], .cursor-pointer, input, textarea, option, [contenteditable='true'], [data-blu-loupe]",
      );
      show(!native);
    };

    const onLeave = () => show(false);

    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      delete document.documentElement.dataset.bluCursor;
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled, kind, x, y]);

  if (!kind || !enabled) return null;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[90]"
      style={{ x, y, opacity: visible ? 1 : 0 }}
    >
      <div
        className={`drop-shadow-[0_0_1px_white] ${kind === "water" ? "-translate-x-1/2 -translate-y-full" : "-translate-x-1/2 -translate-y-1/2"}`}
      >
        {kind === "air" ? <AirCursor reduceMotion={!!reduceMotion} /> : <DropCursor reduceMotion={!!reduceMotion} />}
      </div>
    </motion.div>
  );
}

function DropCursor({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <motion.svg
      width="28"
      height="28"
      viewBox="0 0 32 32"
      fill="none"
      animate={reduceMotion ? undefined : { y: [0, 1.5, 0], scale: [1, 1.06, 1] }}
      transition={reduceMotion ? undefined : { duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
    >
      <path
        d="M16 30c0 0-10-11.2-10-17.2a10 10 0 0 1 20 0C26 18.8 16 30 16 30Z"
        fill="#08546C"
        stroke="#ffffff"
        strokeWidth="1.4"
      />
      <path
        d="M12.2 13.2c.7-1.8 2.2-3.2 3.2-4.2"
        stroke="#A0BACC"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </motion.svg>
  );
}

function AirCursor({ reduceMotion }: { reduceMotion: boolean }) {
  const lines = [
    { d: "M5 11h12.5a3.2 3.2 0 1 0-2.4-5", delay: 0, shift: 5 },
    { d: "M5 16.5h18a3.2 3.2 0 1 1-2.4 5", delay: 0.18, shift: 7 },
    { d: "M5 22h9.5a2.6 2.6 0 1 0-2-4", delay: 0.32, shift: 4 },
  ];

  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      {lines.map((line) => (
        <motion.path
          key={line.d}
          d={line.d}
          stroke="#08546C"
          strokeWidth="2.4"
          strokeLinecap="round"
          paintOrder="stroke"
          style={{ filter: "drop-shadow(0 0 1px #fff) drop-shadow(0 0 1px #fff)" }}
          animate={reduceMotion ? undefined : { x: [0, line.shift, 0], opacity: [0.45, 1, 0.45] }}
          transition={
            reduceMotion
              ? undefined
              : { duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: line.delay }
          }
        />
      ))}
    </svg>
  );
}
