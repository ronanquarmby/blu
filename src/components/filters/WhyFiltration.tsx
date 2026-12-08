"use client";

import { TextReveal } from "@/lib/rde";

const reasons = [
  {
    title: "The tap is not the treatment plant",
    body: "Municipal water is treated before it travels. By the time it reaches a kitchen, chlorine used on the journey, particles from pipes and storage, and dissolved impurities can still be in the glass.",
  },
  {
    title: "Taste is part of daily life",
    body: "Water that tastes of chlorine or metal shows up in drinking, in the kettle, and in tea and coffee. Filtration is as much about the water you want to use as the water you want to trust.",
  },
  {
    title: "A home system is a choice",
    body: "An under-sink filter sits out of the way and works on the water you actually pour. You are no longer limited to whatever arrived in the pipe that morning.",
  },
];

const beyond = [
  {
    title: "Drinking",
    body: "A clearer, quieter taste for the water you drink through the day.",
  },
  {
    title: "Tea and coffee",
    body: "Less chlorine in the water, so the drink you make is not competing with the tap.",
  },
  {
    title: "Cooking",
    body: "The same filtered water for pots, bottles and the everyday pours that never needed to taste like a treatment plant.",
  },
  {
    title: "The stages, not one trick",
    body: "PPC takes particles and residual chlorine. The RO membrane reduces dissolved impurities. T33 polishes the taste on the way out.",
  },
];

export function WhyFiltration() {
  return (
    <section id="why" className="scroll-mt-28 bg-[#F4F7FA] py-16 md:py-24">
      <div className="blu-container-wide">
        <div className="max-w-2xl">
          <TextReveal>
            <p className="text-[0.68rem] font-medium uppercase tracking-[0.24em] text-blu-teal">
              Why it matters here
            </p>
          </TextReveal>
          <TextReveal delay={0.06}>
            <h2 className="mt-3 font-display text-[clamp(1.85rem,4vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-blu-deep">
              South African water still deserves a filter.
            </h2>
          </TextReveal>
          <TextReveal delay={0.1}>
            <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-blu-muted md:text-lg">
              Treatment at the plant is not the same as the water in your glass. Blu filtration is
              for the last stretch — the kitchen — where taste, clarity and everyday use meet.
            </p>
          </TextReveal>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {reasons.map((item) => (
            <article
              key={item.title}
              className="rounded-3xl border border-blu-deep/10 bg-white p-6 shadow-[0_12px_32px_rgba(2,37,52,0.05)]"
            >
              <h3 className="font-display text-xl font-semibold tracking-[-0.02em] text-blu-deep">
                {item.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-blu-muted md:text-base">{item.body}</p>
            </article>
          ))}
        </div>

        <div className="mt-14 max-w-2xl">
          <TextReveal>
            <p className="text-[0.68rem] font-medium uppercase tracking-[0.24em] text-blu-teal">
              More than clean water
            </p>
          </TextReveal>
          <TextReveal delay={0.06}>
            <h2 className="mt-3 font-display text-[clamp(1.75rem,3.5vw,2.75rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-blu-deep">
              The 600G changes how the water is used.
            </h2>
          </TextReveal>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {beyond.map((item) => (
            <article key={item.title} className="rounded-2xl bg-white p-5 ring-1 ring-blu-deep/10">
              <h3 className="font-display text-lg font-semibold text-blu-deep">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-blu-muted md:text-base">{item.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
