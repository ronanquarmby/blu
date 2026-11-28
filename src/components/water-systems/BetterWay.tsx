"use client";

import { TextReveal } from "@/lib/rde";

const beats = [
  {
    title: "Hot water, without the wait of boiling a kettle.",
    copy: "Coffee and tea moments start sooner — Blu supplies the hot water for the ritual you already love.",
  },
  {
    title: "Cold water, without stocking the fridge first.",
    copy: "Refreshingly cold water when you want it, not when bottles happen to be ready.",
  },
  {
    title: "Sparkling, without a second appliance.",
    copy: "On the Blu 4-in-1, sparkling water lives in the same system — for spritzers and soda-style drinks at home.",
  },
  {
    title: "Ambient, whenever you want a simple pour.",
    copy: "Filtered room-temperature water on tap — no wait, no fridge run, just clean water when you need it.",
  },
];

export function BetterWay() {
  return (
    <section className="relative overflow-hidden bg-[#022534] py-20 text-white md:py-28">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage: "url(/assets/lifestyle/water-lifestyle-kitchen.webp)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-0 bg-[#022534]/75" aria-hidden />

      <div className="relative z-10 blu-container-wide">
        <TextReveal>
          <p className="text-[0.68rem] font-medium uppercase tracking-[0.24em] text-blu-pale">
            The better way to live
          </p>
        </TextReveal>
        <TextReveal delay={0.06}>
          <h2 className="mt-4 max-w-[14ch] font-display text-[clamp(2.25rem,5vw,4rem)] font-semibold leading-[1.02] tracking-[-0.03em]">
            Less waiting. More living.
          </h2>
        </TextReveal>

        <div className="mt-14 grid gap-8 md:grid-cols-2">
          {beats.map((beat, index) => (
            <TextReveal key={beat.title} delay={0.08 + index * 0.05}>
              <article className="border-t border-white/20 pt-6">
                <h3 className="font-display text-xl font-semibold leading-snug md:text-2xl">
                  {beat.title}
                </h3>
                <p className="mt-3 max-w-[42ch] text-sm leading-relaxed text-white/80 md:text-base">
                  {beat.copy}
                </p>
              </article>
            </TextReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
