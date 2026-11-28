import type { Metadata } from "next";
import { FAQAccordion } from "@/components/content/FAQAccordion";
import { SupportPage } from "@/components/content/SupportPage";
import { pageContent } from "@/lib/content/pages";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers to common Blu questions about water systems, dehumidifiers and ordering.",
};

export default function FAQPage() {
  return (
    <SupportPage
      title={pageContent.faq.title}
      intro="Answers to common Blu questions about products, accessories and ordering."
    >
      <FAQAccordion items={[...pageContent.faq.items]} />
    </SupportPage>
  );
}
