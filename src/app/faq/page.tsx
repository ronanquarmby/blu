import { FAQAccordion } from "@/components/content/FAQAccordion";
import { SupportPage } from "@/components/content/SupportPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageContent } from "@/lib/content/pages";
import { seo } from "@/lib/seo/metadata";
import { breadcrumbSchema, faqSchema, graph, indexableFaqs } from "@/lib/seo/schema";

export const metadata = seo.faq;

const crumbs = [
  { name: "Home", href: "/" },
  { name: "FAQ", href: "/faq" },
];

export default function FAQPage() {
  return (
    <SupportPage
      title={pageContent.faq.title}
      intro="Answers about Blu under-sink water systems, dehumidifiers, RO filters, South African shipping and the 1-year warranty."
      crumbs={crumbs}
    >
      <JsonLd data={graph(breadcrumbSchema(crumbs), faqSchema(indexableFaqs(pageContent.faq.items)))} />
      <FAQAccordion items={[...pageContent.faq.items]} />
    </SupportPage>
  );
}
