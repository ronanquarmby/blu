"use client";

import { motion, useReducedMotion } from "framer-motion";
import { TextReveal } from "@/lib/rde";
import { PrimaryButton } from "@/components/ui/PrimaryButton";

const heroModes = [
  { id: "boil" as const, label: "Boiling" },
  { id: "cold" as const, label: "Ice-cold" },
  { id: "sparkle" as const, label: "Sparkling" },
  { id: "ambient" as const, label: "Ambient", note: "(4-in-1)" },
];

export function WaterHero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative min-h-[100svh] overflow-hidden bg-[#022534] text-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/lifestyle/water-lifestyle-kitchen.webp"
        alt="Blu under-sink water system installed in a contemporary kitchen"
        className="absolute inset-0 h-full w-full object-cover object-[68%_center] md:object-center"
        width={1024}
        height={576}
        fetchPriority="high"
      />
      <div
        className="pointer-events-none absolute inset-0"
        data-video-slot="water-hero-film"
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
              Introducing Blu Water Systems
            </p>
          </TextReveal>
          <TextReveal immediate delay={0.08}>
            <h1 className="mt-5 font-display text-[clamp(2.6rem,7vw,5.25rem)] font-semibold leading-[0.98] tracking-[-0.035em]">
              <span className="block text-white">Your favourite drinks.</span>
              <span className="block text-blu-pale">One beautiful system.</span>
            </h1>
          </TextReveal>
          <TextReveal immediate delay={0.14}>
            <p className="mt-6 max-w-[38ch] text-base leading-relaxed text-white/92 md:text-lg">
              Blu 4-in-1 under-sink systems for boiling, ice-cold, sparkling and ambient water —
              plus a dedicated water chiller for South African homes.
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

          <ul className="mt-10 flex flex-wrap gap-x-5 gap-y-4 text-[0.7rem] uppercase tracking-[0.18em] text-white/80">
            {heroModes.map((mode, index) => (
              <motion.li
                key={mode.id}
                className="inline-flex items-center gap-2.5"
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: reduceMotion ? 0 : 0.28 + index * 0.08,
                  duration: 0.45,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <span className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-blu-pale backdrop-blur-sm">
                  <ModeVisual kind={mode.id} reduceMotion={!!reduceMotion} />
                </span>
                <span className="inline-flex items-baseline gap-1.5">
                  <span>{mode.label}</span>
                  {"note" in mode && mode.note ? (
                    <span className="normal-case tracking-normal text-white/50">{mode.note}</span>
                  ) : null}
                </span>
              </motion.li>
            ))}
          </ul>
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

function ModeVisual({
  kind,
  reduceMotion,
}: {
  kind: "boil" | "cold" | "sparkle" | "ambient";
  reduceMotion: boolean;
}) {
  if (kind === "boil") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
        {[
          { x: 8, delay: 0 },
          { x: 12, delay: 0.25 },
          { x: 16, delay: 0.45 },
        ].map((steam) => (
          <motion.path
            key={steam.x}
            d={`M${steam.x} 8c0.6-1.2 0.6-2.2 0-3.4`}
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            animate={
              reduceMotion
                ? { opacity: 0.55 }
                : { opacity: [0.15, 0.9, 0.15], y: [2, -3, 2] }
            }
            transition={{
              duration: 1.6,
              delay: steam.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
        <motion.path
          d="M8 14c0 2.2 1.8 4 4 4s4-1.8 4-4c0-3-4-5-4-8.5 0 3.5-4 5.5-4 8.5Z"
          stroke="currentColor"
          strokeWidth="1.4"
          animate={reduceMotion ? undefined : { scale: [1, 1.04, 1] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        />
        <path d="M9.5 19.5h5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === "cold") {
    return (
      <motion.svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden
        animate={reduceMotion ? undefined : { rotate: [0, 8, -6, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      >
        <path
          d="M12 3v18M5.2 7.2l13.6 9.6M18.8 7.2 5.2 16.8"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <path
          d="M12 8.2l2.1-1.15M12 8.2 9.9 7.05M12 15.8l2.1 1.15M12 15.8l-2.1 1.15"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </motion.svg>
    );
  }

  if (kind === "sparkle") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
        {[
          { cx: 8, cy: 15, r: 1.35, delay: 0 },
          { cx: 12.5, cy: 17, r: 1.1, delay: 0.35 },
          { cx: 16, cy: 14.5, r: 1.45, delay: 0.7 },
          { cx: 10, cy: 11, r: 0.95, delay: 0.2 },
        ].map((bubble) => (
          <motion.circle
            key={`${bubble.cx}-${bubble.cy}`}
            cx={bubble.cx}
            cy={bubble.cy}
            r={bubble.r}
            stroke="currentColor"
            strokeWidth="1.1"
            fill="currentColor"
            fillOpacity="0.15"
            animate={
              reduceMotion
                ? { opacity: 0.7 }
                : {
                    cy: [bubble.cy, bubble.cy - 7, bubble.cy - 11],
                    opacity: [0.2, 0.95, 0],
                  }
            }
            transition={{
              duration: 2.4,
              delay: bubble.delay,
              repeat: Infinity,
              ease: "easeOut",
            }}
          />
        ))}
        <path
          d="M6.5 19c2.6-2.8 8.4-2.8 11 0"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <motion.path
        d="M12 4.5c0 0-5 6.2-5 10a5 5 0 0 0 10 0c0-3.8-5-10-5-10Z"
        stroke="currentColor"
        strokeWidth="1.4"
        animate={reduceMotion ? undefined : { y: [0, 1, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.path
        d="M9.5 14.5c1.2 1 3.8 1 5 0"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        animate={reduceMotion ? undefined : { opacity: [0.35, 1, 0.35] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      />
    </svg>
  );
}
