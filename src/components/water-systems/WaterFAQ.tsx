"use client";

import { TextReveal } from "@/lib/rde";
import { FAQAccordion } from "@/components/content/FAQAccordion";

/** Only answers grounded in existing product/commerce documentation. */
const faqs = [
  {
    question: "How does Blu work?",
    answer:
      "A compact unit installs under the sink and connects to a compatible countertop faucet. On the 4-in-1 you select boiling, ice-cold, sparkling or ambient filtered water as needed.",
  },
  {
    question: "What is the difference between the two models?",
    answer:
      "Blu 4-in-1 — 4L provides boiling, ice-cold, sparkling and ambient filtered water. The Blu Water Chiller is a dedicated ice-cold filtered water system. Chiller photography and final shipping details will follow before orders open.",
  },
  {
    question: "What water functions does each model provide?",
    answer:
      "4-in-1: boiling, ice-cold, sparkling and ambient. Water Chiller: ice-cold filtered water.",
  },
  {
    question: "How much space does installation require?",
    answer:
      "Exact dimensions are still to be confirmed in final product documentation. Confirm under-sink clearance and water supply before ordering.",
  },
  {
    question: "How is it installed? Does it require plumbing?",
    answer:
      "Yes — professional plumbing installation is recommended. Full installation guidance will be supplied with final product documentation.",
  },
  {
    question: "Is the Smart Tap included?",
    answer:
      "No. The Blu Smart Tap is an optional add-on for the Blu 4-in-1 only — it is not available with the Water Chiller.",
  },
  {
    question: "Can I add a 100G or 600G filter?",
    answer:
      "Yes. Both the 4-in-1 and the Water Chiller can be configured with a Blu RO filter (choose one). Filters include starter cartridges; replacement PPC, RO and T33 cartridges are sold separately when you need them.",
  },
  {
    question: "What is required for sparkling water?",
    answer:
      "Sparkling water is available on the Blu 4-in-1 — 4L model. Blu dispenses sparkling water; flavoured soda-style drinks are created by adding your own ingredients.",
  },
  {
    question: "What are the ongoing costs?",
    answer:
      "Replacement cartridges for your RO filter, plus any filter maintenance and running costs published with final product documentation.",
  },
  {
    question: "What are the warranty terms?",
    answer:
      "Warranty terms will be published once finalised. Do not rely on placeholder copy for claims.",
  },
  {
    question: "What delivery and installation services are available?",
    answer:
      "Shipping timelines, rates and installation services will be confirmed before launch.",
  },
];

export function WaterFAQ() {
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
