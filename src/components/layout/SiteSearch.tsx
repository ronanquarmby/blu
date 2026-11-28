"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { formatMoney } from "@/lib/config/store";
import type { Product } from "@/lib/types/product";
import { PlaceholderMedia } from "@/components/media/PlaceholderMedia";

const pageResults = [
  {
    href: "/shop",
    title: "Shop",
    subtitle: "Browse the full Blu collection",
    keywords: ["shop", "products", "catalogue", "buy", "store"],
  },
  {
    href: "/water-systems",
    title: "Water Systems",
    subtitle: "4-in-1 and water chiller",
    keywords: ["water", "boiling", "sparkling", "chiller", "under-sink", "faucet", "4-in-1"],
  },
  {
    href: "/dehumidifiers",
    title: "Dehumidifiers",
    subtitle: "A drier, healthier home",
    keywords: ["dehumidifier", "humidity", "moisture", "air"],
  },
  {
    href: "/shop?category=filters",
    title: "Filters",
    subtitle: "100G, 600G and cartridges",
    keywords: ["filter", "filters", "ro", "100g", "600g", "ppc", "t33", "cartridge", "purifier"],
  },
  {
    href: "/shop?category=taps",
    title: "Taps",
    subtitle: "Blu Smart Tap",
    keywords: ["tap", "taps", "faucet", "smart tap", "countertop"],
  },
  {
    href: "/about",
    title: "Our Story",
    subtitle: "About Blu and better living",
    keywords: ["about", "story", "brand", "company"],
  },
  {
    href: "/faq",
    title: "FAQ",
    subtitle: "Common questions",
    keywords: ["faq", "faqs", "questions", "help", "support"],
  },
  {
    href: "/shipping-returns",
    title: "Shipping & Returns",
    subtitle: "Delivery and returns guidance",
    keywords: ["shipping", "delivery", "returns", "refund", "courier"],
  },
  {
    href: "/manuals",
    title: "Manuals",
    subtitle: "Product guides and PDF downloads",
    keywords: ["manual", "manuals", "pdf", "guide", "instructions", "user guide"],
  },
  {
    href: "/warranty",
    title: "Warranty",
    subtitle: "Coverage and claims guidance",
    keywords: ["warranty", "warrant", "guarantee", "claim", "cover"],
  },
  {
    href: "/contact",
    title: "Contact",
    subtitle: "Get in touch with Blu",
    keywords: ["contact", "email", "phone", "message", "support"],
  },
  {
    href: "/privacy",
    title: "Privacy Policy",
    subtitle: "How Blu handles your information",
    keywords: ["privacy", "policy", "data", "personal"],
  },
  {
    href: "/terms",
    title: "Terms & Conditions",
    subtitle: "Purchase and site terms",
    keywords: ["terms", "conditions", "legal", "policy"],
  },
];

type SiteSearchProps = {
  open: boolean;
  onClose: () => void;
};

export function SiteSearch({ open, onClose }: SiteSearchProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    const t = window.setTimeout(() => inputRef.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open || products.length > 0) return;
    let cancelled = false;
    setLoading(true);
    fetch("/api/catalogue")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && Array.isArray(data.products)) setProducts(data.products);
      })
      .catch(() => {
        /* keep empty */
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, products.length]);

  const q = query.trim().toLowerCase();
  const hasQuery = q.length > 0;

  const matchedProducts = useMemo(() => {
    if (!hasQuery) return [];
    return products
      .filter((p) => {
        const hay = [
          p.name,
          p.shortName,
          p.sku,
          p.family,
          p.category,
          p.shortDescription,
          p.seo.title,
        ]
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 8);
  }, [products, q, hasQuery]);

  const matchedPages = useMemo(() => {
    if (!hasQuery) return [];
    return pageResults.filter((p) => {
      const hay = [p.title, p.subtitle, ...p.keywords].join(" ").toLowerCase();
      return hay.includes(q) || p.keywords.some((k) => k.startsWith(q) || q.startsWith(k));
    });
  }, [q, hasQuery]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Search">
      <button
        type="button"
        className="absolute inset-0 bg-blu-deep/20 backdrop-blur-[2px]"
        aria-label="Close search"
        onClick={onClose}
      />
      <div className="relative mx-auto mt-[max(5.5rem,12vh)] w-[min(100%-1.5rem,36rem)]">
        <div className="overflow-hidden rounded-2xl border border-blu-deep/10 bg-white/55 shadow-xl backdrop-blur-sm">
          <div className="flex items-center gap-3 border-b border-blu-deep/10 px-4 py-3">
            <span className="text-blu-deep/70" aria-hidden>
              <SearchGlyph />
            </span>
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products and pages…"
              className="blu-search-input min-w-0 flex-1 bg-transparent text-[0.95rem] text-blu-deep outline-none placeholder:text-blu-muted"
              autoComplete="off"
              spellCheck={false}
            />
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-2 py-1 text-xs text-blu-muted hover:bg-blu-deep/5 hover:text-blu-deep"
            >
              Esc
            </button>
          </div>

          {hasQuery && (
            <div className="max-h-[min(60vh,28rem)] overflow-y-auto p-2">
              {loading && products.length === 0 ? (
                <p className="px-3 py-6 text-sm text-blu-muted">Searching…</p>
              ) : (
                <>
                  <p className="px-3 pb-1 pt-2 text-[0.65rem] font-medium uppercase tracking-[0.16em] text-blu-muted">
                    Products
                  </p>
                  {matchedProducts.length === 0 ? (
                    <p className="px-3 py-3 text-sm text-blu-muted">No products match “{query}”.</p>
                  ) : (
                    <ul className="space-y-1">
                      {matchedProducts.map((product) => (
                        <li key={product.id}>
                          <Link
                            href={`/products/${product.slug}`}
                            onClick={onClose}
                            className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-white/50"
                          >
                            <div className="h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-white/70">
                              <PlaceholderMedia
                                src={product.media.primary}
                                alt={product.name}
                                inset="tight"
                                zoom={1.1}
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-blu-deep">
                                {product.name}
                              </p>
                              <p className="truncate text-xs text-blu-muted">{product.family}</p>
                            </div>
                            <span className="shrink-0 text-sm tabular-nums text-blu-deep">
                              {formatMoney(product.priceMinor)}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}

                  {matchedPages.length > 0 && (
                    <>
                      <p className="px-3 pb-1 pt-4 text-[0.65rem] font-medium uppercase tracking-[0.16em] text-blu-muted">
                        Pages
                      </p>
                      <ul className="space-y-1 pb-1">
                        {matchedPages.map((page) => (
                          <li key={page.href}>
                            <Link
                              href={page.href}
                              onClick={onClose}
                              className="block rounded-xl px-3 py-2.5 hover:bg-white/50"
                            >
                              <p className="text-sm font-medium text-blu-deep">{page.title}</p>
                              <p className="text-xs text-blu-muted">{page.subtitle}</p>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SearchGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
