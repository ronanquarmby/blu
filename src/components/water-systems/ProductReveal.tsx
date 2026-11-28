"use client";

import { useState } from "react";
import { TextReveal } from "@/lib/rde";
import { getAsset } from "@/lib/assets/manifest";

const views = [
  {
    id: "front",
    label: "System",
    assetId: "water-4in1-primary",
    caption: "Compact under-sink unit — Blu 4-in-1 4L",
  },
  {
    id: "rear",
    label: "Connections",
    assetId: "water-4in1-rear",
    caption: "Rear connections and service access",
  },
  {
    id: "faucet",
    label: "Faucet",
    assetId: "faucet-primary",
    caption: "Optional Blu Smart Tap — sold separately",
  },
  {
    id: "controls",
    label: "Controls",
    assetId: "faucet-controls",
    caption: "Intuitive water selection controls",
  },
] as const;

export function ProductReveal() {
  const [active, setActive] = useState<(typeof views)[number]["id"]>("front");
  const current = views.find((v) => v.id === active) ?? views[0];
  const asset = getAsset(current.assetId);

  return (
    <section id="engineering" className="bg-white py-20 md:py-28">
      <div className="blu-container-wide">
        <div className="max-w-2xl">
          <TextReveal>
            <p className="text-[0.68rem] font-medium uppercase tracking-[0.24em] text-blu-teal">
              Beautifully considered
            </p>
          </TextReveal>
          <TextReveal delay={0.06}>
            <h2 className="mt-4 font-display text-[clamp(2rem,4.5vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-blu-deep">
              Down to the last detail.
            </h2>
          </TextReveal>
          <TextReveal delay={0.1}>
            <p className="mt-5 max-w-[44ch] text-base text-blu-muted md:text-lg">
              A discreet under-sink system paired with an optional countertop faucet — designed for
              calm kitchens and everyday use.
            </p>
          </TextReveal>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#edf3f7] md:aspect-[5/4]">
            {asset.src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={asset.src}
                src={asset.src}
                alt={asset.alt}
                className="absolute inset-0 h-full w-full object-contain p-8 md:p-12"
                loading="lazy"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-blu-muted">
                Image pending
              </div>
            )}
          </div>

          <div>
            <div
              role="tablist"
              aria-label="Product detail views"
              className="flex flex-wrap gap-2"
            >
              {views.map((view) => {
                const selected = view.id === active;
                return (
                  <button
                    key={view.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    className={`cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors ${
                      selected
                        ? "border-blu-deep bg-blu-deep text-white"
                        : "border-blu-deep/20 text-blu-deep hover:border-blu-deep"
                    }`}
                    onClick={() => setActive(view.id)}
                  >
                    {view.label}
                  </button>
                );
              })}
            </div>
            <p className="mt-6 text-base text-blu-muted">{current.caption}</p>
            <ul className="mt-8 space-y-3 text-sm text-blu-deep">
              <li>Verified photography of the Blu 4-in-1 system and Smart Tap.</li>
              <li>Under-sink installation with professional plumbing recommended.</li>
              <li>Exact dimensions pending final product documentation.</li>
              <li>Dedicated Water Chiller photography will appear here once available.</li>
            </ul>
            <a
              href="#choose"
              className="mt-8 inline-flex cursor-pointer text-sm font-medium text-blu-teal underline-offset-4 hover:underline"
            >
              See how Blu fits your kitchen →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
