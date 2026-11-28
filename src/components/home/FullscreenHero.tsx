"use client";

import { TextReveal, ImageParallax } from "@/lib/rde";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { getAsset } from "@/lib/assets/manifest";

export function FullscreenHero() {
  const hero = getAsset("hero-coastal-home");

  return (
    <section className="relative min-h-[100svh] overflow-hidden bg-blu-deep text-white">
      <div className="absolute inset-0">
        <ImageParallax speed={18} className="h-full w-full">
          <div className="relative h-[118%] w-full -mt-[6%]">
            {hero.src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={hero.src}
                alt=""
                className="h-full w-full object-cover object-[center_45%]"
                fetchPriority="high"
              />
            ) : (
              <div className="hero-coastal-scene h-full w-full" aria-hidden />
            )}
          </div>
        </ImageParallax>
        {/* Subtle navy scrim from the left only — keep ocean/sunset visible */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(2,37,52,0.72) 0%, rgba(2,37,52,0.42) 28%, rgba(2,37,52,0.12) 52%, transparent 72%)",
          }}
        />
        {/* Bottom blend into water systems slide */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-28 md:h-40"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.28) 50%, rgba(255,255,255,0.58) 100%)",
          }}
          aria-hidden
        />
      </div>

      <div className="relative z-10 blu-container-wide flex min-h-[100svh] items-center pb-24 pt-28">
        <div className="max-w-2xl md:max-w-[40rem]">
          <TextReveal immediate>
            <h1 className="font-display text-[clamp(3.25rem,8.5vw,6.25rem)] font-semibold leading-[0.95] tracking-[-0.04em]">
              <span className="block whitespace-nowrap text-white">Better Living.</span>
              <span className="block whitespace-nowrap text-blu-pale">By Blu.</span>
            </h1>
          </TextReveal>
          <TextReveal immediate delay={0.14}>
            <p className="mt-7 max-w-[42ch] text-[0.68rem] font-medium uppercase leading-[1.7] tracking-[0.24em] text-white/90 md:max-w-[48ch] md:text-[0.72rem]">
              Smart home solutions for a healthier, more comfortable home.
            </p>
          </TextReveal>
          <TextReveal immediate delay={0.28}>
            <div className="mt-9">
              <PrimaryButton href="/shop" variant="light" size="lg" arrow>
                Explore Products
              </PrimaryButton>
            </div>
          </TextReveal>
        </div>
      </div>

      <a
        href="#water-systems"
        className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 text-white/75 transition hover:text-white"
        aria-label="Scroll to products"
      >
        <span className="scroll-cue" aria-hidden />
      </a>
    </section>
  );
}
