"use client";

import { TextReveal } from "@/lib/rde";
import { PrimaryButton } from "@/components/ui/PrimaryButton";

export function FiltersHero() {
  return (
    <section
      data-nav-tone="dark"
      data-blu-slide="water"
      className="relative min-h-[100svh] overflow-hidden bg-[#022534] text-white"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/lifestyle/filters-lifestyle-kitchen.webp"
        alt="Blu under-sink RO filter in a modern kitchen"
        className="absolute inset-0 h-full w-full object-cover object-[center_55%]"
        width={1920}
        height={1080}
        fetchPriority="high"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(2,37,52,0.82) 0%, rgba(2,37,52,0.55) 34%, rgba(2,37,52,0.16) 62%, transparent 80%)",
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 md:hidden"
        style={{
          background:
            "linear-gradient(180deg, rgba(2,37,52,0.5) 0%, rgba(2,37,52,0.38) 42%, rgba(2,37,52,0.68) 100%)",
        }}
        aria-hidden
      />

      <div className="relative z-10 blu-container-wide flex min-h-[100svh] items-center pb-24 pt-28">
        <div className="max-w-xl md:max-w-2xl">
          <TextReveal immediate>
            <p className="text-[0.68rem] font-medium uppercase tracking-[0.24em] text-blu-pale">
              Blu water filtration
            </p>
          </TextReveal>
          <TextReveal immediate delay={0.08}>
            <h1 className="mt-5 font-display text-[clamp(2.6rem,7vw,5.25rem)] font-semibold leading-[0.98] tracking-[-0.035em]">
              <span className="block text-white">Water worth</span>
              <span className="block text-blu-pale">pouring.</span>
            </h1>
          </TextReveal>
          <TextReveal immediate delay={0.14}>
            <p className="mt-6 max-w-[40ch] text-base leading-relaxed text-white/92 md:text-lg">
              The Blu 600G under-sink filter for South African kitchens. Cleaner water, better
              taste, and a simple cartridge rhythm once it is installed.
            </p>
          </TextReveal>
          <TextReveal immediate delay={0.2}>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <PrimaryButton href="#why" variant="light" size="lg" arrow>
                Why filter
              </PrimaryButton>
              <PrimaryButton href="#choose" variant="light-outline" size="lg">
                Shop the 600G
              </PrimaryButton>
            </div>
          </TextReveal>
          <TextReveal immediate delay={0.26}>
            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-[0.7rem] uppercase tracking-[0.18em] text-white/75">
              <li>600G RO filter</li>
              <li>Three cartridge stages</li>
              <li>Starter set included</li>
            </ul>
          </TextReveal>
        </div>
      </div>
    </section>
  );
}
