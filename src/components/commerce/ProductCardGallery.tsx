"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { PlaceholderMedia } from "@/components/media/PlaceholderMedia";

const mediaMotion = {
  rest: { scale: 1 },
  hover: { scale: 1.05 },
  tap: { scale: 1.02 },
};

const shellMotion = {
  rest: { boxShadow: "0 1px 2px rgba(2,37,52,0.06)" },
  hover: { boxShadow: "0 14px 28px rgba(2,37,52,0.12)" },
  tap: { boxShadow: "0 6px 14px rgba(2,37,52,0.1)" },
};

export function ProductCardGallery({
  images,
  name,
  href,
}: {
  images: string[];
  name: string;
  href: string;
}) {
  const router = useRouter();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    active: boolean;
    axis: "x" | "y" | null;
    startX: number;
    startY: number;
    scrollLeft: number;
    moved: boolean;
  }>({
    active: false,
    axis: null,
    startX: 0,
    startY: 0,
    scrollLeft: 0,
    moved: false,
  });
  const [index, setIndex] = useState(0);
  const slides = images.length > 0 ? images : [];

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const blockVertical = (event: TouchEvent) => {
      if (drag.current.axis === "x") event.preventDefault();
    };
    el.addEventListener("touchmove", blockVertical, { passive: false });
    return () => el.removeEventListener("touchmove", blockVertical);
  }, [slides.length]);

  const syncIndex = useCallback(() => {
    const el = scrollerRef.current;
    if (!el || !slides.length) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    setIndex(Math.min(Math.max(next, 0), slides.length - 1));
  }, [slides.length]);

  if (slides.length === 0) {
    return (
      <motion.div
        className="aspect-[4/5] overflow-hidden rounded-2xl bg-white"
        variants={shellMotion}
        transition={{ type: "spring", stiffness: 380, damping: 28 }}
      >
        <PlaceholderMedia alt={name} />
      </motion.div>
    );
  }

  if (slides.length === 1) {
    return (
      <motion.button
        type="button"
        className="block w-full cursor-pointer overflow-hidden rounded-2xl bg-white text-left"
        onClick={() => router.push(href)}
        aria-label={`View ${name}`}
        variants={shellMotion}
        transition={{ type: "spring", stiffness: 380, damping: 28 }}
      >
        <div className="aspect-[4/5] overflow-hidden">
          <motion.div
            className="h-full w-full"
            variants={mediaMotion}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
          >
            <PlaceholderMedia src={slides[0]} alt={name} />
          </motion.div>
        </div>
      </motion.button>
    );
  }

  return (
    <motion.div
      className="relative cursor-pointer overflow-hidden rounded-2xl bg-white"
      variants={shellMotion}
      transition={{ type: "spring", stiffness: 380, damping: 28 }}
    >
      <div
        ref={scrollerRef}
        className="flex aspect-[4/5] cursor-pointer snap-x snap-mandatory touch-pan-y overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&_img]:pointer-events-none"
        onScroll={() => {
          const el = scrollerRef.current;
          if (el && el.scrollTop !== 0) el.scrollTop = 0;
          syncIndex();
        }}
        onPointerDown={(e) => {
          const el = scrollerRef.current;
          if (!el || (e.pointerType === "mouse" && e.button !== 0)) return;
          drag.current = {
            active: true,
            axis: null,
            startX: e.clientX,
            startY: e.clientY,
            scrollLeft: el.scrollLeft,
            moved: false,
          };
        }}
        onPointerMove={(e) => {
          const el = scrollerRef.current;
          if (!el || !drag.current.active) return;
          const dx = e.clientX - drag.current.startX;
          const dy = e.clientY - drag.current.startY;
          if (!drag.current.axis) {
            if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
            drag.current.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
            if (drag.current.axis === "y") {
              drag.current.active = false;
              return;
            }
            el.setPointerCapture(e.pointerId);
          }
          if (drag.current.axis !== "x") return;
          drag.current.moved = true;
          el.scrollLeft = drag.current.scrollLeft - dx;
        }}
        onPointerUp={(e) => {
          const el = scrollerRef.current;
          const wasDrag = drag.current.moved || drag.current.axis === "y";
          drag.current.active = false;
          drag.current.axis = null;
          if (el?.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
          if (el && wasDrag && drag.current.moved) {
            const width = el.clientWidth || 1;
            const nearest = Math.round(el.scrollLeft / width);
            el.scrollTo({ left: nearest * width, behavior: "smooth" });
            setIndex(Math.min(Math.max(nearest, 0), slides.length - 1));
          }
          if (!wasDrag) router.push(href);
        }}
        onPointerCancel={() => {
          drag.current.active = false;
          drag.current.axis = null;
        }}
        role="region"
        aria-roledescription="carousel"
        aria-label={`${name} images`}
      >
        {slides.map((src, i) => (
          <div key={`${src}-${i}`} className="h-full w-full shrink-0 snap-center overflow-hidden">
            <motion.div
              className="h-full w-full"
              variants={mediaMotion}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
            >
              <PlaceholderMedia src={src} alt={`${name} ${i + 1}`} />
            </motion.div>
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
        {slides.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 rounded-full transition-all ${
              i === index ? "w-4 bg-blu-teal" : "w-1.5 bg-blu-deep/20"
            }`}
          />
        ))}
      </div>
    </motion.div>
  );
}
