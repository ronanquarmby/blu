"use client";

import { TextReveal } from "@/lib/rde";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import {
  ShowcaseFeatureRow,
  waterShowcaseFeatures,
} from "@/components/home/ShowcaseFeatureRow";

export function WaterSystemShowcase() {
  return (
    <section
      id="water-systems"
      data-blu-slide="water"
      className="relative -mt-px overflow-hidden bg-[#022534] text-white"
    >
      {/* Full-height on mobile so copy isn’t crushed; 16:9 from md up */}
      <div className="relative w-full min-h-[100svh] md:min-h-0 md:aspect-[16/9]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/lifestyle/water-lifestyle-kitchen.webp"
          alt="Blu under-sink water system and Smart Tap in a modern kitchen"
          className="absolute inset-0 h-full w-full object-cover object-[center_40%] md:object-center"
          width={1024}
          height={576}
          decoding="async"
        />

        {/* Soft left shade — stronger / fuller on mobile for stacked copy */}
        <div
          className="pointer-events-none absolute inset-0 hidden md:block"
          style={{
            background:
              "linear-gradient(90deg, rgba(2,37,52,0.72) 0%, rgba(2,37,52,0.48) 28%, rgba(2,37,52,0.18) 48%, transparent 68%)",
          }}
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 md:hidden"
          style={{
            background:
              "linear-gradient(180deg, rgba(2,37,52,0.55) 0%, rgba(2,37,52,0.42) 45%, rgba(2,37,52,0.55) 100%)",
          }}
          aria-hidden
        />

        {/* Top blend from hero */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-24 md:h-32"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.58) 0%, rgba(255,255,255,0.28) 50%, rgba(255,255,255,0) 100%)",
          }}
          aria-hidden
        />

        {/* Bottom blend into dehumidifier slide */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-28 md:h-40"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.28) 50%, rgba(255,255,255,0.58) 100%)",
          }}
          aria-hidden
        />

        <div className="absolute inset-0 z-10 flex items-center py-28 md:py-0">
          <div className="blu-container-wide w-full">
            <div className="max-w-md md:max-w-lg">
              <TextReveal>
                <p className="text-[0.68rem] font-medium uppercase tracking-[0.24em] text-blu-pale">
                  Water Dispenser
                </p>
              </TextReveal>
              <TextReveal delay={0.08}>
                <h2 className="mt-3 font-display text-[clamp(2.15rem,8vw,3.75rem)] font-semibold leading-[1.02] tracking-[-0.03em] md:mt-4">
                  <span className="block text-white">Pure Water.</span>
                  <span className="block text-blu-pale">Your Way.</span>
                </h2>
              </TextReveal>
              <TextReveal delay={0.14}>
                <p className="mt-4 max-w-[38ch] text-sm leading-relaxed text-white/95 md:mt-5 md:text-base">
                  Blu 4-in-1 under-sink systems for boiling, ice-cold, sparkling and ambient water —
                  plus a dedicated water chiller.
                </p>
              </TextReveal>
              <ShowcaseFeatureRow features={waterShowcaseFeatures} />
              <TextReveal delay={0.24}>
                <div className="mt-7 md:mt-10">
                  <PrimaryButton href="/water-systems" variant="light" size="md" arrow className="md:!px-7 md:!py-3.5 md:!text-[0.95rem]">
                    Explore Water Systems
                  </PrimaryButton>
                </div>
              </TextReveal>
            </div>
          </div>
        </div>

        <a
          href="#dehumidifiers"
          className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 text-white/75 transition hover:text-white md:bottom-8"
          aria-label="Scroll to dehumidifiers"
        >
          <span className="scroll-cue" aria-hidden />
        </a>
      </div>
    </section>
  );
}

