import { SupportContentCard, SupportPage } from "@/components/content/SupportPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageContent } from "@/lib/content/pages";
import { seo } from "@/lib/seo/metadata";
import { breadcrumbSchema, graph } from "@/lib/seo/schema";

export const metadata = seo.shipping;

const crumbs = [
  { name: "Home", href: "/" },
  { name: "Shipping & Returns", href: "/shipping-returns" },
];

export default function ShippingReturnsPage() {
  const content = pageContent.shippingReturns;

  return (
    <SupportPage title={content.title} intro={content.intro} crumbs={crumbs}>
      <JsonLd data={graph(breadcrumbSchema(crumbs))} />
      <div className="grid gap-6 md:gap-8">
        {content.sections.map((section) => (
          <SupportContentCard key={section.id}>
            <h2 className="font-display text-2xl text-blu-deep">{section.title}</h2>
            <div className="mt-4 space-y-4 text-[0.95rem] leading-relaxed text-blu-muted">
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </SupportContentCard>
        ))}
      </div>
    </SupportPage>
  );
}
