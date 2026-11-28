"use client";

import { TextReveal } from "@/lib/rde";
import { PrimaryButton } from "@/components/ui/PrimaryButton";

export function FinalCTA() {
  return (
    <section className="relative min-h-[85svh] overflow-hidden bg-[#022534] text-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/lifestyle/water-lifestyle-kitchen.webp"
        alt="Contemporary kitchen with Blu water system"
        className="absolute inset-0 h-full w-full object-cover object-center"
        loading="lazy"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(2,37,52,0.82) 0%, rgba(2,37,52,0.55) 45%, rgba(2,37,52,0.25) 100%)",
        }}
        aria-hidden
      />

      <div className="relative z-10 blu-container-wide flex min-h-[85svh] items-center py-24">
        <div className="max-w-xl">
          <TextReveal>
            <h2 className="font-display text-[clamp(2.5rem,6vw,4.5rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
              Make every day a Blu day.
            </h2>
          </TextReveal>
          <TextReveal delay={0.08}>
            <p className="mt-6 max-w-[34ch] text-base leading-relaxed text-white/90 md:text-lg">
              A better morning. A refreshing afternoon. A little sparkle whenever life calls for it.
            </p>
          </TextReveal>
          <TextReveal delay={0.12}>
            <p className="mt-8 font-display text-xl text-blu-pale md:text-2xl">
              Better Living. By Blu.
            </p>
          </TextReveal>
          <TextReveal delay={0.16}>
            <div className="mt-10">
              <PrimaryButton href="#choose" variant="light" size="lg" arrow>
                Choose Your Blu
              </PrimaryButton>
            </div>
          </TextReveal>
        </div>
      </div>
    </section>
  );
}
