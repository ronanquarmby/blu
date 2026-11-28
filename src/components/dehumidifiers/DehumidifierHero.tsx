"use client";

import { TextReveal } from "@/lib/rde";
import { PrimaryButton } from "@/components/ui/PrimaryButton";

export function DehumidifierHero() {
  return (
    <section className="relative min-h-[100svh] overflow-hidden bg-[#022534] text-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/lifestyle/dehumidifier-lifestyle.webp"
        alt="Blu dehumidifier in a coastal living room at sunset"
        className="absolute inset-0 h-full w-full object-cover object-[center_40%] md:object-center"
        width={1024}
        height={576}
        fetchPriority="high"
      />
      <div
        className="pointer-events-none absolute inset-0"
        data-video-slot="dehumidifier-hero-film"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(2,37,52,0.78) 0%, rgba(2,37,52,0.5) 32%, rgba(2,37,52,0.18) 58%, transparent 78%)",
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 md:hidden"
        style={{
          background:
            "linear-gradient(180deg, rgba(2,37,52,0.45) 0%, rgba(2,37,52,0.35) 40%, rgba(2,37,52,0.65) 100%)",
        }}
        aria-hidden
      />

      <div className="relative z-10 blu-container-wide flex min-h-[100svh] items-center pb-24 pt-28">
        <div className="max-w-xl md:max-w-2xl">
          <TextReveal immediate>
            <p className="text-[0.68rem] font-medium uppercase tracking-[0.24em] text-blu-pale">
              Introducing Blu Dehumidifiers
            </p>
          </TextReveal>
          <TextReveal immediate delay={0.08}>
            <h1 className="mt-5 font-display text-[clamp(2.6rem,7vw,5.25rem)] font-semibold leading-[0.98] tracking-[-0.035em]">
              <span className="block text-white">A drier, healthier</span>
              <span className="block text-blu-pale">home.</span>
            </h1>
          </TextReveal>
          <TextReveal immediate delay={0.14}>
            <p className="mt-6 max-w-[38ch] text-base leading-relaxed text-white/92 md:text-lg">
              Remove excess humidity, help prevent mould and create a fresher, more comfortable
              living space — especially in humid or coastal environments.
            </p>
          </TextReveal>
          <TextReveal immediate delay={0.2}>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <PrimaryButton href="#moments" variant="light" size="lg" arrow>
                Discover Blu
              </PrimaryButton>
              <PrimaryButton href="#choose" variant="light-outline" size="lg">
                Choose Your Blu
              </PrimaryButton>
            </div>
          </TextReveal>
          <TextReveal immediate delay={0.26}>
            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-[0.7rem] uppercase tracking-[0.18em] text-white/75">
              <li>Reduces humidity</li>
              <li>Helps prevent mould</li>
              <li>More comfortable air</li>
            </ul>
          </TextReveal>
        </div>
      </div>

      <a
        href="#moments"
        className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 text-white/70 transition hover:text-white"
        aria-label="Scroll to explore"
      >
        <span className="scroll-cue" aria-hidden />
      </a>
    </section>
  );
}
