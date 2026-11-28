import { SupportContentCard, SupportPage } from "@/components/content/SupportPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageContent } from "@/lib/content/pages";
import { seo } from "@/lib/seo/metadata";
import { breadcrumbSchema, graph } from "@/lib/seo/schema";

export const metadata = seo.privacy;

const crumbs = [
  { name: "Home", href: "/" },
  { name: "Privacy Policy", href: "/privacy" },
];

export default function PrivacyPage() {
  const [intro, ...rest] = pageContent.privacy.body;

  return (
    <SupportPage eyebrow="Legal" title={pageContent.privacy.title} intro={intro} crumbs={crumbs}>
      <JsonLd data={graph(breadcrumbSchema(crumbs))} />
      <SupportContentCard>
        <ul className="space-y-5">
          {rest.map((paragraph) => (
            <li key={paragraph} className="flex gap-3 text-[0.95rem] leading-relaxed text-blu-muted">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blu-teal" aria-hidden />
              <span>{paragraph}</span>
            </li>
          ))}
        </ul>
      </SupportContentCard>
    </SupportPage>
  );
}
