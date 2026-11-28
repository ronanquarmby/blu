"use client";

import { TextReveal } from "@/lib/rde";
import { FAQAccordion } from "@/components/content/FAQAccordion";
import { dehumidifierFaqs } from "@/lib/content/product-faqs";

export function DehumidifierFAQ() {
  return (
    <section id="faq" className="bg-white py-20 md:py-28">
      <div className="blu-container-wide">
        <div className="mb-10 max-w-2xl md:mb-12">
          <TextReveal>
            <p className="text-[0.68rem] font-medium uppercase tracking-[0.24em] text-blu-teal">
              Confidence
            </p>
          </TextReveal>
          <TextReveal delay={0.06}>
            <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-blu-deep">
              Everything you need to know.
            </h2>
          </TextReveal>
        </div>
        <FAQAccordion items={[...dehumidifierFaqs]} columns={2} />
      </div>
    </section>
  );
}
