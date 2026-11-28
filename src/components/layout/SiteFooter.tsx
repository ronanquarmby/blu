"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { SocialLinks } from "@/components/layout/SocialLinks";

const exploreLinks = [
  { href: "/water-systems", label: "Water Systems" },
  { href: "/dehumidifiers", label: "Dehumidifiers" },
  { href: "/shop", label: "Shop" },
  { href: "/shop?category=filters", label: "RO Filters" },
  { href: "/about", label: "Our Story" },
  { href: "/faq", label: "FAQ" },
  { href: "/manuals", label: "Manuals" },
  { href: "/contact", label: "Contact" },
];

const centerLinks = [
  {
    href: "/shop",
    label: "Products",
    key: "products" as const,
    hint: "Better living starts here",
  },
  {
    href: "/about",
    label: "Our Story",
    key: "story" as const,
    hint: "Better Living. By Blu.",
  },
  {
    href: "/manuals",
    label: "Manuals",
    key: "manuals" as const,
    hint: "Guides for every system",
  },
  {
    href: "/faq",
    label: "Support",
    key: "support" as const,
    hint: "We’re here to help",
  },
];

type LinkKey = (typeof centerLinks)[number]["key"];

export function SiteFooter() {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState<LinkKey | null>(null);

  return (
    <footer className="bg-[#edf3f7] text-blu-deep">
      <div className="blu-container-wide flex flex-col items-center gap-8 py-12 md:flex-row md:justify-between md:gap-10 md:py-14">
        <div className="flex items-center gap-6">
          <Logo variant="dark" href="/" size="xl" />
          <span className="hidden h-8 w-px bg-blu-deep/15 md:block" aria-hidden />
        </div>

        <nav
          className="flex flex-wrap items-center justify-center gap-8 text-sm text-blu-deep/75"
          aria-label="Footer"
        >
          {centerLinks.map((link) => (
            <div
              key={link.href}
              className="relative"
              onMouseEnter={() => setActive(link.key)}
              onMouseLeave={() => setActive(null)}
            >
              <Link
                href={link.href}
                className="relative inline-flex items-center py-1 hover:text-blu-deep"
                onFocus={() => setActive(link.key)}
                onBlur={() => setActive((v) => (v === link.key ? null : v))}
              >
                <motion.span
                  whileHover={reduceMotion ? undefined : { y: -1 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 420, damping: 28 }}
                  className="inline-block"
                >
                  {link.label}
                </motion.span>
                <AnimatePresence>
                  {active === link.key && (
                    <motion.span
                      layoutId="footer-nav-underline"
                      className="absolute inset-x-0 -bottom-0.5 h-px bg-blu-teal/70"
                      initial={reduceMotion ? false : { opacity: 0, scaleX: 0.4 }}
                      animate={{ opacity: 1, scaleX: 1 }}
                      exit={reduceMotion ? undefined : { opacity: 0, scaleX: 0.4 }}
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    />
                  )}
                </AnimatePresence>
              </Link>

              <AnimatePresence>
                {active === link.key && (
                  <motion.div
                    className="pointer-events-none absolute left-1/2 top-full z-20 w-44 -translate-x-1/2 pt-3"
                    initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0, y: 4 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="relative overflow-hidden rounded-xl border border-blu-deep/10 bg-white/90 px-3 py-2.5 text-left shadow-lg backdrop-blur-sm">
                      <FooterAccent kind={link.key} reduceMotion={!!reduceMotion} />
                      <p className="text-[0.65rem] font-medium uppercase tracking-[0.14em] text-blu-deep/45">
                        Blu
                      </p>
                      <p className="mt-1 text-xs leading-snug text-blu-deep/80">{link.hint}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </nav>

        <SocialLinks tone="dark" />
      </div>

      <nav aria-label="Popular pages" className="border-t border-blu-deep/10">
        <ul className="blu-container-wide flex flex-wrap items-center justify-center gap-x-6 gap-y-2 py-4 text-sm text-blu-deep/75">
          {exploreLinks.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="hover:text-blu-deep">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="border-t border-blu-deep/10">
        <div className="blu-container-wide flex flex-col gap-2 py-4 text-xs text-blu-muted md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Blu. All rights reserved.</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/privacy" className="hover:text-blu-deep">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-blu-deep">
              Terms
            </Link>
            <Link href="/shipping-returns" className="hover:text-blu-deep">
              Shipping
            </Link>
            <Link href="/warranty" className="hover:text-blu-deep">
              Warranty
            </Link>
            <Link href="/contact" className="hover:text-blu-deep">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterAccent({
  kind,
  reduceMotion,
}: {
  kind: LinkKey;
  reduceMotion: boolean;
}) {
  if (kind === "products") {
    return (
      <div className="pointer-events-none absolute -right-1 -top-1 h-12 w-12" aria-hidden>
        <svg viewBox="0 0 48 48" className="h-full w-full">
          <motion.path
            d="M24 8c0 0-7 9-7 14a7 7 0 1 0 14 0c0-5-7-14-7-14Z"
            fill="rgba(8,84,108,0.2)"
            initial={reduceMotion ? false : { y: -3, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.35 }}
          />
          {!reduceMotion && (
            <motion.circle
              cx="24"
              cy="22"
              r="12"
              fill="none"
              stroke="rgba(8,84,108,0.25)"
              strokeWidth="1"
              initial={{ opacity: 0.5, scale: 0.7 }}
              animate={{ opacity: 0, scale: 1.2 }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
            />
          )}
        </svg>
      </div>
    );
  }

  if (kind === "story") {
    return (
      <motion.div
        className="mb-2 h-px w-full origin-left bg-blu-teal/50"
        initial={reduceMotion ? false : { scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden
      />
    );
  }

  if (kind === "manuals") {
    return (
      <div className="pointer-events-none absolute right-2 top-2" aria-hidden>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <motion.rect
            x="3"
            y="2.5"
            width="12"
            height="13"
            rx="1.5"
            stroke="rgba(8,84,108,0.35)"
            strokeWidth="1.2"
            initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.45 }}
          />
          <motion.path
            d="M6 6.5h6M6 9h6M6 11.5h4"
            stroke="rgba(8,84,108,0.35)"
            strokeWidth="1.2"
            strokeLinecap="round"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15, duration: 0.3 }}
          />
        </svg>
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute right-2.5 top-2.5 flex items-center gap-1" aria-hidden>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="block h-1.5 w-1.5 rounded-full bg-blu-teal/70"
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
