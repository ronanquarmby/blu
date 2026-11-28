"use client";

import { useId, useState } from "react";
import { TextReveal, usePrefersReducedMotion } from "@/lib/rde";

type MomentId = "humidity" | "condensation" | "coastal" | "comfort";

const moments: {
  id: MomentId;
  label: string;
  headline: string;
  copy: string;
  image: string;
  focus: string;
  tone: string;
}[] = [
  {
    id: "humidity",
    label: "Excess Humidity",
    headline: "Take the heaviness out of the air.",
    copy: "When indoor humidity rises, Blu helps bring it back to a fresher, more breathable feel.",
    image: "/assets/lifestyle/dehumidifier-moment-humidity.jpg",
    focus: "object-[72%_48%]",
    tone: "from-[#022534]/70 via-[#022534]/35 to-transparent",
  },
  {
    id: "condensation",
    label: "Condensation",
    headline: "Clearer windows. Calmer mornings.",
    copy: "Help reduce the damp film on glass and surfaces that comes with moist indoor air.",
    image: "/assets/lifestyle/dehumidifier-moment-condensation.jpg",
    focus: "object-[62%_48%]",
    tone: "from-[#022534]/65 via-[#08546C]/25 to-transparent",
  },
  {
    id: "coastal",
    label: "Coastal Living",
    headline: "Built for humid climates.",
    copy: "Especially useful where coastal air and everyday living push moisture indoors.",
    image: "/assets/lifestyle/dehumidifier-moment-coastal.jpg",
    focus: "object-[72%_48%]",
    tone: "from-[#022534]/55 via-[#A0BACC]/20 to-transparent",
  },
  {
    id: "comfort",
    label: "Home Comfort",
    headline: "A home that simply feels better.",
    copy: "Drier air supports everyday comfort — from living rooms to bedrooms and beyond.",
    image: "/assets/lifestyle/dehumidifier-moment-comfort.jpg",
    focus: "object-[70%_48%]",
    tone: "from-[#022534]/8 via-[#022534]/45 to-transparent",
  },
];

export function LifestyleMoments() {
  const [active, setActive] = useState<MomentId>("humidity");
  const reduced = usePrefersReducedMotion();
  const baseId = useId();
  const current = moments.find((m) => m.id === active) ?? moments[0];

  return (
    <section id="moments" className="relative bg-[#F4F7FA] py-20 md:py-28">
      <div className="blu-container-wide">
        <TextReveal>
          <p className="text-[0.68rem] font-medium uppercase tracking-[0.24em] text-blu-teal">
            One system. So many spaces.
          </p>
        </TextReveal>
        <TextReveal delay={0.06}>
          <h2 className="mt-4 max-w-[18ch] font-display text-[clamp(2rem,4.5vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-blu-deep">
            Made for real home conditions.
          </h2>
        </TextReveal>
        <TextReveal delay={0.1}>
          <p className="mt-5 max-w-[42ch] text-base text-blu-muted md:text-lg">
            From damp corners to coastal humidity — Blu helps create a fresher indoor environment.
          </p>
        </TextReveal>

        <div className="mt-12 space-y-10 md:hidden">
          {moments.map((moment) => (
            <article key={moment.id} className="overflow-hidden rounded-2xl">
              <div className="relative aspect-[4/5]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={moment.image}
                  alt=""
                  className={`absolute inset-0 h-full w-full object-cover ${moment.focus}`}
                  loading="lazy"
                />
                <div className={`absolute inset-0 bg-gradient-to-t ${moment.tone}`} />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <p className="text-[0.65rem] uppercase tracking-[0.2em] text-white/70">
                    {moment.label}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold leading-tight">
                    {moment.headline}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/90">{moment.copy}</p>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-14 hidden gap-12 md:grid md:grid-cols-[1.15fr_0.85fr] md:items-start">
          <div className={`relative overflow-hidden rounded-2xl ${reduced ? "" : "md:sticky md:top-28"}`}>
            <div className="relative aspect-[16/11]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={current.id}
                src={current.image}
                alt=""
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${current.focus}`}
              />
              <div className={`absolute inset-0 bg-gradient-to-r ${current.tone}`} />
              <div className="absolute inset-x-0 bottom-0 p-8 text-white lg:p-10">
                <p className="text-[0.68rem] uppercase tracking-[0.22em] text-white/70">
                  {current.label}
                </p>
                <h3 className="mt-3 max-w-[18ch] font-display text-[clamp(1.75rem,3vw,2.75rem)] font-semibold leading-[1.05]">
                  {current.headline}
                </h3>
                <p className="mt-4 max-w-[38ch] text-base leading-relaxed text-white/92">
                  {current.copy}
                </p>
              </div>
            </div>
          </div>

          <div role="tablist" aria-label="Home comfort moments" className="flex flex-col gap-2">
            {moments.map((moment, index) => {
              const selected = moment.id === active;
              return (
                <button
                  key={moment.id}
                  type="button"
                  role="tab"
                  id={`${baseId}-tab-${moment.id}`}
                  aria-selected={selected}
                  aria-controls={`${baseId}-panel`}
                  className={`cursor-pointer rounded-sm border px-5 py-5 text-left transition-colors ${
                    selected
                      ? "border-blu-deep bg-white text-blu-deep shadow-sm"
                      : "border-transparent bg-transparent text-blu-deep/70 hover:border-blu-deep/15 hover:bg-white/70 hover:text-blu-deep"
                  }`}
                  onClick={() => setActive(moment.id)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
                      e.preventDefault();
                      setActive(moments[(index + 1) % moments.length].id);
                    }
                    if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
                      e.preventDefault();
                      setActive(moments[(index - 1 + moments.length) % moments.length].id);
                    }
                  }}
                >
                  <span className="text-[0.65rem] font-medium uppercase tracking-[0.2em] text-blu-teal">
                    {String(index + 1).padStart(2, "0")} · {moment.label}
                  </span>
                  <span className="mt-2 block font-display text-xl font-semibold leading-snug">
                    {moment.headline}
                  </span>
                </button>
              );
            })}
          </div>
          <div id={`${baseId}-panel`} role="tabpanel" className="sr-only" aria-live="polite">
            {current.headline}. {current.copy}
          </div>
        </div>
      </div>
    </section>
  );
}
