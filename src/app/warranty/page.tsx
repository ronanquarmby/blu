import type { Metadata } from "next";
import { SupportContentCard, SupportPage } from "@/components/content/SupportPage";
import { pageContent } from "@/lib/content/pages";

export const metadata: Metadata = {
  title: "Warranty",
  description:
    "Blu’s 1-year limited warranty covers manufacturing defects under normal use. Learn what is covered and how to claim.",
};

export default function WarrantyPage() {
  const content = pageContent.warranty;

  return (
    <SupportPage title={content.title} intro={content.intro}>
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
