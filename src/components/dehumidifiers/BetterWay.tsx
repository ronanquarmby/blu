"use client";

import { TextReveal } from "@/lib/rde";

const beats = [
  {
    title: "Less dampness in the rooms you use most.",
    copy: "Help manage excess moisture where it shows up — living spaces, bedrooms and corners that feel heavy.",
  },
  {
    title: "Less condensation on everyday surfaces.",
    copy: "Support clearer mornings and a fresher feel when humid air meets cool glass and walls.",
  },
  {
    title: "More comfort in humid or coastal homes.",
    copy: "Especially useful where outdoor humidity naturally finds its way indoors.",
  },
  {
    title: "A calmer home environment, day after day.",
    copy: "The focus is everyday comfort — not exaggerated savings or unverified health claims.",
  },
];

export function BetterWay() {
  return (
    <section className="relative overflow-hidden bg-[#022534] py-20 text-white md:py-28">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage: "url(/assets/lifestyle/dehumidifier-lifestyle.webp)",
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
            Less damp. More comfort.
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
