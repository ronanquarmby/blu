"use client";

import { useState } from "react";
import { TextReveal } from "@/lib/rde";
import { filterFaqs } from "@/lib/content/filters";

export function FiltersFAQ() {
  const [open, setOpen] = useState(0);

  return (
    <section className="bg-white py-16 md:py-24">
      <div className="blu-container-wide">
        <TextReveal>
          <p className="text-[0.68rem] font-medium uppercase tracking-[0.24em] text-blu-teal">
            Questions
          </p>
        </TextReveal>
        <TextReveal delay={0.06}>
          <h2 className="mt-3 max-w-[14ch] font-display text-[clamp(1.85rem,4vw,3rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-blu-deep">
            Everything about the 600G.
          </h2>
        </TextReveal>
        <div className="mt-8 divide-y divide-blu-deep/10 border-y border-blu-deep/10">
          {filterFaqs.map((item, index) => {
            const expanded = open === index;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left"
                  aria-expanded={expanded}
                  onClick={() => setOpen(expanded ? -1 : index)}
                >
                  <span className="font-display text-lg font-semibold text-blu-deep md:text-xl">
                    {item.question}
                  </span>
                  <span aria-hidden className="text-blu-teal">
                    {expanded ? "–" : "+"}
                  </span>
                </button>
                {expanded ? (
                  <p className="max-w-[68ch] pb-5 text-sm leading-relaxed text-blu-muted md:text-base">
                    {item.answer}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
