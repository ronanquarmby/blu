"use client";

import { TextReveal } from "@/lib/rde";

const chapters = [
  {
    id: "hot",
    eyebrow: "Hot water",
    headline: "Warmth, whenever you want it.",
    copy: "Ready for coffee, tea and the everyday rituals that start with hot water — supplied by Blu, finished by you.",
    models: "Blu 4-in-1",
    bg: "bg-[#F4F7FA]",
    text: "text-blu-deep",
    muted: "text-blu-muted",
    focus: "object-[75%_30%]",
  },
  {
    id: "chilled",
    eyebrow: "Chilled water",
    headline: "Cooler moments start here.",
    copy: "Crystal-clear ice-cold water on demand — without filling the fridge with bottles in advance.",
    models: "Blu 4-in-1 and Water Chiller",
    bg: "bg-white",
    text: "text-blu-deep",
    muted: "text-blu-muted",
    focus: "object-[35%_55%]",
  },
  {
    id: "sparkling",
    eyebrow: "Sparkling water",
    headline: "Every day deserves a little sparkle.",
    copy: "Pour sparkling water for spritzers and soda-style drinks at home. Blu dispenses sparkling water — flavour is yours to add.",
    models: "Blu 4-in-1 — 4L",
    bg: "bg-[#022534]",
    text: "text-white",
    muted: "text-white/75",
    focus: "object-[50%_40%]",
  },
  {
    id: "ambient",
    eyebrow: "Ambient water",
    headline: "Everyday filtered water, ready.",
    copy: "Ambient filtered water for cooking, filling bottles and the quiet rituals that do not need heat or chill.",
    models: "Blu 4-in-1 — 4L",
    bg: "bg-[#edf3f7]",
    text: "text-blu-deep",
    muted: "text-blu-muted",
    focus: "object-[55%_45%]",
  },
];

export function WaterExperiences() {
  return (
    <section aria-label="Immersive water experiences">
      {chapters.map((chapter) => (
        <div key={chapter.id} className={`${chapter.bg} ${chapter.text}`}>
          <div className="blu-container-wide grid items-center gap-10 py-16 md:grid-cols-2 md:gap-14 md:py-24">
            <div className={chapter.id === "chilled" ? "md:order-2" : undefined}>
              <TextReveal>
                <p className="text-[0.68rem] font-medium uppercase tracking-[0.24em] text-blu-teal">
                  {chapter.eyebrow}
                </p>
              </TextReveal>
              <TextReveal delay={0.06}>
                <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
                  {chapter.headline}
                </h2>
              </TextReveal>
              <TextReveal delay={0.1}>
                <p className={`mt-5 max-w-[40ch] text-base leading-relaxed md:text-lg ${chapter.muted}`}>
                  {chapter.copy}
                </p>
              </TextReveal>
              <TextReveal delay={0.14}>
                <p className={`mt-6 text-sm ${chapter.muted}`}>{chapter.models}</p>
              </TextReveal>
            </div>
            <div className={`relative aspect-[4/5] overflow-hidden rounded-2xl md:aspect-[5/6] ${chapter.id === "chilled" ? "md:order-1" : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/lifestyle/water-lifestyle-kitchen.webp"
                alt=""
                className={`absolute inset-0 h-full w-full object-cover ${chapter.focus}`}
                loading="lazy"
              />
              {chapter.id === "sparkling" ? (
                <div className="absolute inset-0 bg-[#022534]/35" aria-hidden />
              ) : null}
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
