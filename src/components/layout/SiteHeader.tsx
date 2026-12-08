"use client";

import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { useCart } from "@/components/cart/CartProvider";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { MobileNavigation } from "./MobileNavigation";
import { PrimaryNav } from "./PrimaryNav";
import { SiteSearch } from "./SiteSearch";

const productLinks = [
  { href: "/water-systems", label: "Water Systems" },
  { href: "/dehumidifiers", label: "Dehumidifiers" },
  { href: "/shop?category=filters", label: "Filters" },
  { href: "/shop?category=taps", label: "Taps" },
  { href: "/shop", label: "Shop all" },
];

const supportLinks = [
  { href: "/faq", label: "FAQ" },
  { href: "/manuals", label: "Manuals" },
  { href: "/shipping-returns", label: "Shipping & returns" },
  { href: "/warranty", label: "Warranty" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ tone = "auto" }: { tone?: "auto" | "solid" | "overlay" }) {
  const { itemCount, openDrawer } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [onLight, setOnLight] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (tone !== "overlay") {
      setOnLight(false);
      return;
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const header = document.querySelector("header");
      if (!header) return;
      const bottom = header.getBoundingClientRect().bottom;
      const y = Math.min(Math.max(bottom * 0.45, 8), window.innerHeight - 1);
      const xs = [0.2, 0.5, 0.8].map((part) => window.innerWidth * part);
      let lightHits = 0;
      let seen = 0;
      for (const x of xs) {
        const node = document.elementsFromPoint(x, y).find((el) => !el.closest("header"));
        if (!node) continue;
        seen += 1;
        if (surfaceTone(node) === "light") lightHits += 1;
      }
      const next = seen > 0 && lightHits > seen / 2;
      setOnLight((current) => (current === next ? current : next));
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
  }, [tone]);

  // Overlay routes (homepage / lifestyle): white chrome over dark imagery.
  // On a light slide the same chrome sits on a darker glass so it stays readable.
  // Solid/auto (shop & light pages): dark logo + blu text.
  // Unscrolled on a dark slide: transparent. Mobile menu forces dark chrome on white.
  const light = !mobileOpen && tone === "overlay";
  const darkened = light && onLight;
  const frosted = scrolled || mobileOpen || darkened;
  const iconCls = light
    ? "cursor-pointer text-white/90 hover:bg-white/10 hover:text-white"
    : "cursor-pointer text-blu-deep/80 hover:bg-blu-deep/5 hover:text-blu-deep";
  const cartCls = light
    ? "cursor-pointer border-white/40 text-white hover:bg-white/10"
    : "cursor-pointer border-blu-deep/20 text-blu-deep hover:bg-blu-deep/5";

  const mobileLinks = [
    ...productLinks,
    { href: "/about", label: "Our Story" },
    ...supportLinks,
    { href: "/shop", label: "Shop Now" },
  ];

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-30 transition-[background-color,border-color,box-shadow] duration-300 ${
          frosted
            ? light
              ? darkened
                ? "border-b border-white/15 bg-[#022534]/70 shadow-[0_10px_30px_rgba(2,37,52,0.16)] backdrop-blur-md"
                : "border-b border-white/10 bg-white/15 backdrop-blur-sm"
              : mobileOpen
                ? "border-b border-blu-deep/10 bg-white"
                : "border-b border-blu-deep/10 bg-white/55 backdrop-blur-sm"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="blu-container-wide flex h-[4.75rem] items-center justify-between gap-4 pt-3 md:grid md:h-[5.5rem] md:grid-cols-[1fr_auto_1fr] md:gap-0 md:pt-4">
          <div className="min-w-0 shrink-0 justify-self-start">
            <Logo variant={light ? "light" : "dark"} size="md" />
          </div>

          <PrimaryNav light={light} onLight={darkened} />

          <div className="flex items-center justify-self-end gap-3 md:gap-3">
            <button
              type="button"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full ${iconCls}`}
              aria-label="Search products"
              aria-expanded={searchOpen}
              onClick={() => {
                setSearchOpen(true);
                setMobileOpen(false);
              }}
            >
              <SearchIcon />
            </button>
            <button
              type="button"
              onClick={openDrawer}
              className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full border md:w-auto md:px-3.5 ${cartCls}`}
              aria-label={`Open cart, ${itemCount} items`}
            >
              <CartIcon />
              {itemCount > 0 && (
                <span
                  className={`absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-blu-teal px-1 text-[0.65rem] tabular-nums text-white md:static md:ml-1.5 md:bg-transparent md:px-0 md:text-xs ${
                    light ? "md:text-white/90" : "md:text-blu-deep/80"
                  }`}
                >
                  {itemCount}
                </span>
              )}
            </button>
            <PrimaryButton
              href="/shop"
              variant={light ? "light" : "primary"}
              size="sm"
              arrow
              className="hidden shrink-0 whitespace-nowrap md:inline-flex md:px-3 md:py-1.5 md:text-xs lg:px-4 lg:py-2 lg:text-sm"
            >
              Shop Now
            </PrimaryButton>
            <button
              type="button"
              className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full md:hidden ${
                light ? "text-white hover:bg-white/10" : "text-blu-deep hover:bg-blu-deep/5"
              }`}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </header>
      <MobileNavigation open={mobileOpen} onClose={() => setMobileOpen(false)} links={mobileLinks} />
      <SiteSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

function surfaceTone(node: Element): "light" | "dark" {
  const marked = node.closest("[data-nav-tone]");
  if (marked instanceof HTMLElement) {
    if (marked.dataset.navTone === "light") return "light";
    if (marked.dataset.navTone === "dark") return "dark";
  }

  if (node instanceof HTMLImageElement || node instanceof HTMLVideoElement) {
    const rect = node.getBoundingClientRect();
    if (rect.width > window.innerWidth * 0.65) return "dark";
  }

  let current: HTMLElement | null = node instanceof HTMLElement ? node : null;
  while (current && current !== document.documentElement) {
    if (current.closest("header")) break;
    const skipFill = current.matches("a, button, input, select, textarea");
    const bg = skipFill ? null : parseColor(getComputedStyle(current).backgroundColor);
    if (bg && bg.a >= 0.5) return luminance(bg) >= 0.55 ? "light" : "dark";
    current = current.parentElement;
  }
  return "dark";
}

function parseColor(input: string) {
  const match = input.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)/);
  if (!match) return null;
  return {
    r: Number(match[1]),
    g: Number(match[2]),
    b: Number(match[3]),
    a: match[4] === undefined ? 1 : Number(match[4]),
  };
}

function luminance(color: { r: number; g: number; b: number }) {
  const channel = (value: number) => {
    const unit = value / 255;
    return unit <= 0.03928 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b);
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M7 8h10l-.7 9.1a2 2 0 0 1-2 1.9H9.7a2 2 0 0 1-2-1.9L7 8Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M9 8V7a3 3 0 0 1 6 0v1" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
