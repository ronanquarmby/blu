"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

const productLinks = [
  { href: "/water-systems", label: "Water Systems", hint: "4-in-1 and water chiller" },
  { href: "/dehumidifiers", label: "Dehumidifiers", hint: "Balanced indoor air" },
  { href: "/shop?category=filters", label: "Filters", hint: "100G, 600G and cartridges" },
  { href: "/shop?category=taps", label: "Taps", hint: "Blu Smart Tap" },
  { href: "/shop", label: "Shop all", hint: "The full Blu range" },
];

const supportLinks = [
  { href: "/faq", label: "FAQ" },
  { href: "/manuals", label: "Manuals" },
  { href: "/shipping-returns", label: "Shipping & returns" },
  { href: "/warranty", label: "Warranty" },
  { href: "/contact", label: "Contact" },
];

type PrimaryNavProps = {
  light: boolean;
  /** White menu over a light slide — panels use a darker glass so the links stay readable. */
  onLight?: boolean;
};

export function PrimaryNav({ light, onLight = false }: PrimaryNavProps) {
  const reduceMotion = useReducedMotion();
  const [productsOpen, setProductsOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [storyHover, setStoryHover] = useState(false);
  const [active, setActive] = useState<"products" | "story" | "support" | null>(null);
  const productsRef = useRef<HTMLDivElement>(null);
  const supportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointer = (e: MouseEvent) => {
      if (productsRef.current && !productsRef.current.contains(e.target as Node)) {
        setProductsOpen(false);
      }
      if (supportRef.current && !supportRef.current.contains(e.target as Node)) {
        setSupportOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, []);

  const linkCls = light
    ? "relative inline-flex h-9 cursor-pointer items-center gap-1.5 text-[0.9375rem] font-medium leading-none tracking-[0.06em] text-white/90 hover:text-white"
    : "relative inline-flex h-9 cursor-pointer items-center gap-1.5 text-[0.9375rem] font-medium leading-none tracking-[0.06em] text-blu-deep/80 hover:text-blu-deep";

  const dropdownPanelCls = light
    ? onLight
      ? "border-white/15 bg-[#022534]/92 text-white"
      : "border-white/15 bg-white/15 text-white"
    : "border-blu-deep/10 bg-white/90 text-blu-deep";

  const dropdownItemCls = light
    ? "text-white/90 hover:bg-white/10 hover:text-white"
    : "text-blu-deep/85 hover:bg-blu-deep/5 hover:text-blu-deep";

  const accent = light ? "rgba(255,255,255,0.55)" : "rgba(8,84,108,0.45)";
  const accentStrong = light ? "rgba(255,255,255,0.9)" : "rgba(8,84,108,0.85)";

  function openProducts() {
    setProductsOpen(true);
    setSupportOpen(false);
    setActive("products");
  }

  function openSupport() {
    setSupportOpen(true);
    setProductsOpen(false);
    setActive("support");
  }

  return (
    <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
      <div
        className="relative"
        ref={productsRef}
        onMouseEnter={openProducts}
        onMouseLeave={() => {
          setProductsOpen(false);
          setActive((v) => (v === "products" ? null : v));
        }}
      >
        <NavTrigger
          className={linkCls}
          expanded={productsOpen}
          onClick={() => {
            setProductsOpen((v) => !v);
            setSupportOpen(false);
            setActive("products");
          }}
          onFocus={() => setActive("products")}
          underline={active === "products"}
          accent={accentStrong}
          reduceMotion={!!reduceMotion}
        >
          Products
        </NavTrigger>

        <AnimatePresence>
          {productsOpen && (
            <DropdownShell widthClass="w-[17.5rem]" panelClass={dropdownPanelCls} reduceMotion={!!reduceMotion}>
              <ProductsAccent light={light} reduceMotion={!!reduceMotion} />
              <p className={`px-3 pb-1 pt-2 text-[0.65rem] font-medium uppercase tracking-[0.16em] ${light ? "text-white/55" : "text-blu-deep/45"}`}>
                Better living starts here
              </p>
              <ul className="space-y-0.5 p-1.5 pt-0">
                {productLinks.map((link, i) => (
                  <motion.li
                    key={link.href}
                    initial={reduceMotion ? false : { opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 * i, duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link
                      href={link.href}
                      className={`block rounded-xl px-3 py-2.5 ${dropdownItemCls}`}
                      onClick={() => setProductsOpen(false)}
                    >
                      <span className="block text-sm font-medium">{link.label}</span>
                      <span className={`mt-0.5 block text-xs ${light ? "text-white/55" : "text-blu-deep/50"}`}>
                        {link.hint}
                      </span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </DropdownShell>
          )}
        </AnimatePresence>
      </div>

      <div
        className="relative"
        onMouseEnter={() => {
          setStoryHover(true);
          setActive("story");
          setProductsOpen(false);
          setSupportOpen(false);
        }}
        onMouseLeave={() => {
          setStoryHover(false);
          setActive((v) => (v === "story" ? null : v));
        }}
      >
        <Link
          href="/about"
          className={linkCls}
          onFocus={() => setActive("story")}
          onBlur={() => setActive((v) => (v === "story" ? null : v))}
        >
          Our Story
          <NavUnderline show={active === "story"} accent={accentStrong} reduceMotion={!!reduceMotion} />
        </Link>

        <AnimatePresence>
          {storyHover && (
            <motion.div
              className="pointer-events-none absolute left-1/2 top-full z-40 w-56 -translate-x-1/2 pt-3"
              initial={reduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: 4 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <div
                className={`overflow-hidden rounded-2xl border px-4 py-3 shadow-xl backdrop-blur-sm ${dropdownPanelCls}`}
              >
                <StoryAccent light={light} reduceMotion={!!reduceMotion} />
                <p className={`text-[0.65rem] font-medium uppercase tracking-[0.16em] ${light ? "text-white/55" : "text-blu-deep/45"}`}>
                  Better Living
                </p>
                <p className={`mt-1 text-sm font-medium ${light ? "text-white" : "text-blu-deep"}`}>
                  By Blu
                </p>
                <p className={`mt-1.5 text-xs leading-relaxed ${light ? "text-white/65" : "text-blu-deep/60"}`}>
                  Quiet systems for cleaner water and healthier air.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div
        className="relative"
        ref={supportRef}
        onMouseEnter={openSupport}
        onMouseLeave={() => {
          setSupportOpen(false);
          setActive((v) => (v === "support" ? null : v));
        }}
      >
        <NavTrigger
          className={linkCls}
          expanded={supportOpen}
          onClick={() => {
            setSupportOpen((v) => !v);
            setProductsOpen(false);
            setActive("support");
          }}
          onFocus={() => setActive("support")}
          underline={active === "support"}
          accent={accentStrong}
          reduceMotion={!!reduceMotion}
        >
          Support
        </NavTrigger>

        <AnimatePresence>
          {supportOpen && (
            <DropdownShell widthClass="w-56" panelClass={dropdownPanelCls} reduceMotion={!!reduceMotion}>
              <SupportAccent reduceMotion={!!reduceMotion} accent={accent} />
              <p className={`px-3 pb-1 pt-2 text-[0.65rem] font-medium uppercase tracking-[0.16em] ${light ? "text-white/55" : "text-blu-deep/45"}`}>
                We’re here to help
              </p>
              <ul className="space-y-0.5 p-1.5 pt-0">
                {supportLinks.map((link, i) => (
                  <motion.li
                    key={link.href}
                    initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.035 * i, duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link
                      href={link.href}
                      className={`block rounded-xl px-3 py-2.5 text-sm ${dropdownItemCls}`}
                      onClick={() => setSupportOpen(false)}
                    >
                      {link.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </DropdownShell>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
}

function NavTrigger({
  children,
  className,
  expanded,
  onClick,
  onFocus,
  underline,
  accent,
  reduceMotion,
}: {
  children: ReactNode;
  className: string;
  expanded: boolean;
  onClick: () => void;
  onFocus: () => void;
  underline: boolean;
  accent: string;
  reduceMotion: boolean;
}) {
  return (
    <button
      type="button"
      className={className}
      aria-expanded={expanded}
      onClick={onClick}
      onFocus={onFocus}
    >
      {children}
      <motion.span
        className="ml-0.5 inline-flex shrink-0 items-center justify-center opacity-80"
        animate={{ rotate: expanded ? 180 : 0 }}
        transition={reduceMotion ? { duration: 0 } : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className="block">
          <path
            d="M3.5 6.25 8 10.75l4.5-4.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </motion.span>
      <NavUnderline show={underline} accent={accent} reduceMotion={reduceMotion} />
    </button>
  );
}

function NavUnderline({
  show,
  accent,
  reduceMotion,
}: {
  show: boolean;
  accent: string;
  reduceMotion: boolean;
}) {
  return (
    <AnimatePresence>
      {show && (
        <motion.span
          layoutId="primary-nav-underline"
          className="absolute inset-x-0 -bottom-1 h-px"
          style={{ backgroundColor: accent }}
          initial={reduceMotion ? false : { opacity: 0, scaleX: 0.4 }}
          animate={{ opacity: 1, scaleX: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0, scaleX: 0.4 }}
          transition={{ type: "spring", stiffness: 420, damping: 32 }}
        />
      )}
    </AnimatePresence>
  );
}

function DropdownShell({
  children,
  widthClass,
  panelClass,
  reduceMotion,
}: {
  children: ReactNode;
  widthClass: string;
  panelClass: string;
  reduceMotion: boolean;
}) {
  return (
    <motion.div
      className={`absolute left-1/2 top-full z-40 ${widthClass} -translate-x-1/2 pt-3`}
      initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: 6, scale: 0.98 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className={`relative overflow-hidden rounded-2xl border shadow-xl backdrop-blur-sm ${panelClass}`}>
        {children}
      </div>
    </motion.div>
  );
}

function ProductsAccent({ light, reduceMotion }: { light: boolean; reduceMotion: boolean }) {
  const stroke = light ? "rgba(255,255,255,0.35)" : "rgba(8,84,108,0.28)";
  const fill = light ? "rgba(255,255,255,0.18)" : "rgba(8,84,108,0.12)";
  return (
    <div className="pointer-events-none absolute -right-2 -top-2 h-20 w-20" aria-hidden>
      <svg viewBox="0 0 80 80" className="h-full w-full">
        <motion.circle
          cx="48"
          cy="28"
          r="10"
          fill={fill}
          initial={reduceMotion ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        />
        {!reduceMotion &&
          [18, 26, 34].map((r, i) => (
            <motion.circle
              key={r}
              cx="48"
              cy="28"
              r={r}
              fill="none"
              stroke={stroke}
              strokeWidth="1"
              initial={{ opacity: 0.45, scale: 0.7 }}
              animate={{ opacity: 0, scale: 1.15 }}
              transition={{
                duration: 2.2,
                delay: i * 0.35,
                repeat: Infinity,
                ease: "easeOut",
              }}
            />
          ))}
        <motion.path
          d="M48 14c0 0-10 12-10 20a10 10 0 1 0 20 0c0-8-10-20-10-20Z"
          fill={light ? "rgba(255,255,255,0.55)" : "rgba(8,84,108,0.35)"}
          initial={reduceMotion ? false : { y: -4, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.05 }}
        />
      </svg>
    </div>
  );
}

function StoryAccent({ light, reduceMotion }: { light: boolean; reduceMotion: boolean }) {
  return (
    <motion.div
      className="mb-2 h-px w-full origin-left"
      style={{ backgroundColor: light ? "rgba(255,255,255,0.35)" : "rgba(8,84,108,0.25)" }}
      initial={reduceMotion ? false : { scaleX: 0 }}
      animate={{ scaleX: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      aria-hidden
    />
  );
}

function SupportAccent({
  reduceMotion,
  accent,
}: {
  reduceMotion: boolean;
  accent: string;
}) {
  return (
    <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-1" aria-hidden>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="block h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: accent }}
          animate={
            reduceMotion
              ? { opacity: 0.7 }
              : { opacity: [0.35, 1, 0.35], y: [0, -2, 0] }
          }
          transition={{
            duration: 1.4,
            delay: i * 0.18,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
