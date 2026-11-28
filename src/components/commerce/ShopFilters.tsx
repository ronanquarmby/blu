"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

type CategoryId = "all" | "water-systems" | "dehumidifiers" | "filters" | "taps";

const categories: { id: CategoryId; label: string; hint: string }[] = [
  { id: "all", label: "All", hint: "Full collection" },
  { id: "water-systems", label: "Water Systems", hint: "4-in-1 & chiller" },
  { id: "dehumidifiers", label: "Dehumidifiers", hint: "Air comfort" },
  { id: "filters", label: "Filters", hint: "100G · 600G · cartridges" },
  { id: "taps", label: "Taps", hint: "Smart Tap" },
];

const sorts = [
  { id: "featured", label: "Featured" },
  { id: "popularity", label: "Popularity" },
  { id: "price-asc", label: "Price ↑" },
  { id: "price-desc", label: "Price ↓" },
  { id: "name", label: "Name" },
];

const easeOut = [0.22, 1, 0.36, 1] as const;

const panelCls =
  "rounded-2xl border-0 bg-white/55 text-blu-deep shadow-xl backdrop-blur-sm";
const itemCls =
  "block w-full cursor-pointer rounded-xl px-3 py-2.5 text-left text-sm text-blu-deep/85 transition hover:bg-blu-deep/5 hover:text-blu-deep";

const svgProps = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  "aria-hidden": true as const,
};

function CategoryIcon({
  id,
  reduceMotion,
}: {
  id: CategoryId;
  reduceMotion: boolean;
}) {
  if (id === "all") {
    return (
      <motion.svg {...svgProps}>
        {[
          { cx: 7, cy: 8, d: 0 },
          { cx: 12, cy: 6.5, d: 0.05 },
          { cx: 17, cy: 8.5, d: 0.1 },
          { cx: 7.5, cy: 14, d: 0.08 },
          { cx: 12.5, cy: 15.5, d: 0.12 },
          { cx: 17, cy: 13.5, d: 0.04 },
        ].map((dot) => (
          <motion.circle
            key={`${dot.cx}-${dot.cy}`}
            cx={dot.cx}
            cy={dot.cy}
            r={1.35}
            fill="currentColor"
            variants={{
              rest: { opacity: 0.45, scale: 1 },
              hover: {
                opacity: [0.45, 1, 0.55],
                scale: [1, 1.35, 1],
                transition: {
                  duration: 0.9,
                  delay: dot.d,
                  repeat: Infinity,
                  ease: "easeInOut",
                },
              },
              active: reduceMotion
                ? { opacity: 1, scale: 1 }
                : {
                    opacity: [0.7, 1, 0.7],
                    scale: [1, 1.15, 1],
                    transition: {
                      duration: 1.6,
                      delay: dot.d,
                      repeat: Infinity,
                      ease: "easeInOut",
                    },
                  },
              tap: { scale: 0.9, opacity: 1 },
            }}
          />
        ))}
      </motion.svg>
    );
  }

  if (id === "water-systems") {
    return (
      <motion.svg {...svgProps}>
        <motion.path
          d="M12 3.8c0 0-5.2 6.5-5.2 10.4a5.2 5.2 0 0 0 10.4 0C17.2 10.3 12 3.8 12 3.8Z"
          stroke="currentColor"
          strokeWidth="1.4"
          variants={{
            rest: { y: 0, scale: 1 },
            hover: {
              y: [0, 1.5, 0],
              scale: [1, 1.06, 1],
              transition: { duration: 0.9, repeat: Infinity, ease: "easeInOut" },
            },
            active: reduceMotion
              ? { y: 0 }
              : {
                  y: [0, 1.2, 0],
                  transition: { duration: 1.8, repeat: Infinity, ease: "easeInOut" },
                },
            tap: { scale: 0.92 },
          }}
        />
        {[
          { cx: 10, cy: 12.5, r: 0.9, delay: 0 },
          { cx: 13.2, cy: 14, r: 0.75, delay: 0.2 },
          { cx: 11.5, cy: 15.8, r: 0.65, delay: 0.35 },
        ].map((b) => (
          <motion.circle
            key={`${b.cx}-${b.cy}`}
            cx={b.cx}
            cy={b.cy}
            r={b.r}
            fill="currentColor"
            variants={{
              rest: { opacity: 0.25, y: 0 },
              hover: {
                opacity: [0.2, 0.95, 0],
                y: [0, -5, -8],
                transition: {
                  duration: 1.2,
                  delay: b.delay,
                  repeat: Infinity,
                  ease: "easeOut",
                },
              },
              active: reduceMotion
                ? { opacity: 0.55 }
                : {
                    opacity: [0.25, 0.85, 0.25],
                    y: [0, -3, 0],
                    transition: {
                      duration: 1.6,
                      delay: b.delay,
                      repeat: Infinity,
                      ease: "easeInOut",
                    },
                  },
              tap: { opacity: 0.7 },
            }}
          />
        ))}
      </motion.svg>
    );
  }

  if (id === "dehumidifiers") {
    return (
      <motion.svg {...svgProps}>
        <motion.path
          d="M12 4c0 0-4.6 5.6-4.6 9.2a4.6 4.6 0 0 0 9.2 0C16.6 9.6 12 4 12 4Z"
          stroke="currentColor"
          strokeWidth="1.35"
          variants={{
            rest: { scale: 1, opacity: 0.95 },
            hover: {
              scale: [1, 0.88, 1],
              opacity: [0.95, 0.55, 0.95],
              transition: { duration: 1.1, repeat: Infinity, ease: "easeInOut" },
            },
            active: reduceMotion
              ? { scale: 1 }
              : {
                  scale: [1, 0.94, 1],
                  transition: { duration: 2, repeat: Infinity, ease: "easeInOut" },
                },
            tap: { scale: 0.9 },
          }}
        />
        {[0, 1, 2].map((i) => (
          <motion.path
            key={i}
            d={`M5 ${17.5 + i * 1.6}c2.2-1.8 11.8-1.8 14 0`}
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinecap="round"
            variants={{
              rest: { opacity: 0.25, x: 0 },
              hover: {
                opacity: [0.2, 0.9, 0.2],
                x: [0, 2, 0],
                transition: {
                  duration: 1,
                  delay: i * 0.12,
                  repeat: Infinity,
                  ease: "easeInOut",
                },
              },
              active: reduceMotion
                ? { opacity: 0.55 }
                : {
                    opacity: [0.3, 0.85, 0.3],
                    x: [0, 1.5, 0],
                    transition: {
                      duration: 1.8,
                      delay: i * 0.15,
                      repeat: Infinity,
                      ease: "easeInOut",
                    },
                  },
              tap: { opacity: 0.7 },
            }}
          />
        ))}
      </motion.svg>
    );
  }

  if (id === "filters") {
    return (
      <motion.svg {...svgProps}>
        {[
          { y: 5.5, delay: 0, label: "PPC" },
          { y: 10.5, delay: 0.08, label: "RO" },
          { y: 15.5, delay: 0.16, label: "T33" },
        ].map((stage) => (
          <motion.rect
            key={stage.label}
            x="5.5"
            y={stage.y}
            width="13"
            height="3.4"
            rx="1.2"
            stroke="currentColor"
            strokeWidth="1.25"
            variants={{
              rest: { x: 0, opacity: 0.7 },
              hover: {
                x: [0, 2, 0],
                opacity: [0.7, 1, 0.7],
                transition: {
                  duration: 0.85,
                  delay: stage.delay,
                  repeat: Infinity,
                  ease: "easeInOut",
                },
              },
              active: reduceMotion
                ? { opacity: 1 }
                : {
                    x: [0, 1.5, 0],
                    opacity: [0.75, 1, 0.75],
                    transition: {
                      duration: 1.5,
                      delay: stage.delay,
                      repeat: Infinity,
                      ease: "easeInOut",
                    },
                  },
              tap: { scale: 0.96 },
            }}
          />
        ))}
      </motion.svg>
    );
  }

  // taps
  return (
    <motion.svg {...svgProps}>
      <motion.path
        d="M7 8.5h7.5a3 3 0 0 1 3 3V14"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        variants={{
          rest: { rotate: 0 },
          hover: {
            rotate: [0, -4, 0],
            transition: { duration: 0.7, repeat: Infinity, ease: "easeInOut" },
          },
          active: { rotate: 0 },
          tap: { scale: 0.94 },
        }}
      />
      <path
        d="M7 6.5V16M5.5 6.5h3"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <motion.path
        d="M17.5 14.5c0 0-1.2 2.2-1.2 3.5a1.2 1.2 0 0 0 2.4 0c0-1.3-1.2-3.5-1.2-3.5Z"
        fill="currentColor"
        variants={{
          rest: { opacity: 0.35, y: 0 },
          hover: {
            opacity: [0.2, 1, 0.2],
            y: [0, 3, 6],
            transition: { duration: 0.95, repeat: Infinity, ease: "easeOut" },
          },
          active: reduceMotion
            ? { opacity: 0.8 }
            : {
                opacity: [0.35, 1, 0.35],
                y: [0, 2.5, 0],
                transition: { duration: 1.4, repeat: Infinity, ease: "easeInOut" },
              },
          tap: { opacity: 1, y: 2 },
        }}
      />
    </motion.svg>
  );
}

function CategoryTab({
  category,
  active,
  reduceMotion,
  index,
  onSelect,
}: {
  category: (typeof categories)[number];
  active: boolean;
  reduceMotion: boolean;
  index: number;
  onSelect: () => void;
}) {
  return (
    <motion.button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onSelect}
      className={`group relative flex shrink-0 cursor-pointer snap-start items-center gap-2.5 overflow-hidden rounded-2xl border px-3.5 py-2.5 text-left sm:px-4 sm:py-3 ${
        active ? "bg-blu-deep text-white shadow-sm" : "bg-white text-blu-deep"
      }`}
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={
        reduceMotion
          ? { opacity: 1, y: 0, borderColor: active ? "rgb(2,37,52)" : "rgba(2,37,52,0.12)" }
          : active
            ? "active"
            : "rest"
      }
      transition={{
        delay: reduceMotion ? 0 : index * 0.04,
        duration: 0.3,
        ease: easeOut,
      }}
      whileHover={reduceMotion || active ? undefined : "hover"}
      whileTap={reduceMotion ? undefined : "tap"}
      variants={{
        rest: { opacity: 1, y: 0, borderColor: "rgba(2,37,52,0.12)" },
        hover: { y: -2, borderColor: "rgba(61,143,168,0.45)" },
        active: { opacity: 1, y: 0, borderColor: "rgb(2,37,52)" },
        tap: { scale: 0.98 },
      }}
    >
      <motion.span
        className={`relative z-[1] inline-flex size-9 items-center justify-center rounded-xl ${
          active ? "bg-white/12 text-blu-pale" : "bg-[#edf3f7] text-blu-teal"
        }`}
        variants={{
          rest: { scale: 1 },
          hover: { scale: 1.08 },
          active: { scale: 1 },
          tap: { scale: 0.94 },
        }}
        transition={{ type: "spring", stiffness: 420, damping: 24 }}
      >
        <CategoryIcon id={category.id} reduceMotion={!!reduceMotion} />
      </motion.span>
      <span className="relative z-[1] min-w-0">
        <span className="block text-sm font-medium tracking-tight">{category.label}</span>
        <span className={`mt-0.5 block text-[11px] ${active ? "text-white/70" : "text-blu-muted"}`}>
          {category.hint}
        </span>
      </span>
    </motion.button>
  );
}

export function ShopFilters({
  activeCategory,
  activeSort,
}: {
  activeCategory: string;
  activeSort: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reduceMotion = useReducedMotion();
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  const activeSortLabel =
    sorts.find((s) => s.id === activeSort)?.label ?? "Featured";

  function update(next: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(next).forEach(([key, value]) => {
      if (!value || value === "all" || (key === "sort" && value === "featured")) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    const qs = params.toString();
    router.push(qs ? `/shop?${qs}` : "/shop");
  }

  useEffect(() => {
    if (!sortOpen) return;

    function onPointerDown(event: MouseEvent) {
      if (!sortRef.current?.contains(event.target as Node)) {
        setSortOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSortOpen(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [sortOpen]);

  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0 flex-1">
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.16em] text-blu-muted">
          Browse by category
        </p>
        <div
          role="tablist"
          aria-label="Category filters"
          className="-mx-1 flex gap-2 overflow-x-auto overflow-y-visible px-1 pt-2 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {categories.map((c, index) => (
            <CategoryTab
              key={c.id}
              category={c}
              active={activeCategory === c.id}
              reduceMotion={!!reduceMotion}
              index={index}
              onSelect={() => update({ category: c.id })}
            />
          ))}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 text-sm text-blu-muted">
        Sort
        <div className="relative" ref={sortRef}>
          <motion.button
            type="button"
            aria-expanded={sortOpen}
            aria-haspopup="listbox"
            onClick={() => setSortOpen((open) => !open)}
            className={`inline-flex cursor-pointer items-center gap-2 px-3 py-2.5 text-blu-deep ${panelCls}`}
            whileHover={reduceMotion ? undefined : { y: -1 }}
            whileTap={reduceMotion ? undefined : { scale: 0.98 }}
          >
            <span>{activeSortLabel}</span>
            <motion.svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              className="opacity-80"
              aria-hidden
              animate={{ rotate: sortOpen ? 180 : 0 }}
              transition={{ duration: 0.25, ease: easeOut }}
            >
              <path
                d="M3.5 6.25 8 10.75l4.5-4.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </motion.svg>
          </motion.button>

          <AnimatePresence>
            {sortOpen ? (
              <motion.div
                className="absolute right-0 top-full z-20 mt-2 min-w-[10.5rem]"
                initial={reduceMotion ? false : { opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.22, ease: easeOut }}
              >
                <div className={`p-2 ${panelCls}`} role="listbox" aria-label="Sort options">
                  {sorts.map((s) => {
                    const selected = s.id === activeSort;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        className={`${itemCls} ${
                          selected ? "bg-blu-deep/5 font-medium text-blu-deep" : ""
                        }`}
                        onClick={() => {
                          update({ sort: s.id });
                          setSortOpen(false);
                        }}
                      >
                        {s.label}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
