"use client";

import { TextReveal } from "@/lib/rde";
import { PrimaryButton } from "@/components/ui/PrimaryButton";

export function FinalCTA() {
  return (
    <section data-nav-tone="dark" className="relative min-h-[70svh] overflow-hidden bg-[#022534] text-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/lifestyle/filters-lifestyle-kitchen.webp"
        alt="Kitchen with a Blu under-sink water filter"
        className="absolute inset-0 h-full w-full object-cover object-[center_60%]"
        loading="lazy"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(2,37,52,0.84) 0%, rgba(2,37,52,0.55) 48%, rgba(2,37,52,0.28) 100%)",
        }}
        aria-hidden
      />
      <div className="relative z-10 blu-container-wide flex min-h-[70svh] items-center py-24">
        <div className="max-w-xl">
          <TextReveal>
            <h2 className="font-display text-[clamp(2.4rem,6vw,4.25rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
              Better water, from the kitchen.
            </h2>
          </TextReveal>
          <TextReveal delay={0.08}>
            <p className="mt-6 max-w-[36ch] text-base leading-relaxed text-white/90 md:text-lg">
              The 600G, three stages, and a cartridge plan you can keep without thinking about it.
            </p>
          </TextReveal>
          <TextReveal delay={0.12}>
            <p className="mt-8 font-display text-xl text-blu-pale md:text-2xl">Better Living. By Blu.</p>
          </TextReveal>
          <TextReveal delay={0.16}>
            <div className="mt-10">
              <PrimaryButton href="#choose" variant="light" size="lg" arrow>
                Shop the 600G
              </PrimaryButton>
            </div>
          </TextReveal>
        </div>
      </div>
    </section>
  );
}
