"use client";

import { TextReveal } from "@/lib/rde";
import { FAQAccordion } from "@/components/content/FAQAccordion";

/** Only answers grounded in existing product documentation. */
const faqs = [
  {
    question: "How does a Blu dehumidifier work?",
    answer:
      "Place the unit where humidity feels elevated. It draws moisture from the air to help create a fresher indoor environment. Final operating guidance ships with product documentation.",
  },
  {
    question: "What is the difference between the 20L and 50L?",
    answer:
      "The 20L is positioned for everyday residential humidity control. The 50L is a higher-capacity option for larger spaces or greater moisture load. Exact room-size guidance will be published with final specifications.",
  },
  {
    question: "Is the 50L always better?",
    answer:
      "Not necessarily. Choose based on your environment and moisture-control needs rather than assuming larger is automatically better.",
  },
  {
    question: "What spaces is it suited to?",
    answer:
      "Blu dehumidifiers are intended for humid residential environments, including coastal living, damp spaces and everyday home comfort. Recommended space sizes remain to be confirmed.",
  },
  {
    question: "Does it help with mould?",
    answer:
      "By helping reduce excess humidity, Blu can help prevent conditions that encourage mould and mildew. We do not make clinical or medical claims.",
  },
  {
    question: "What about noise, energy and dimensions?",
    answer:
      "Noise, energy and exact dimensions are still to be confirmed in final product documentation.",
  },
  {
    question: "What are the warranty terms?",
    answer:
      "Warranty terms will be published once finalised. Do not rely on placeholder copy for claims.",
  },
  {
    question: "What delivery services are available?",
    answer:
      "Shipping timelines and rates will be confirmed before launch.",
  },
];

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
        <FAQAccordion items={faqs} columns={2} />
      </div>
    </section>
  );
}
