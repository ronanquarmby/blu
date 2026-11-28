import type { Metadata } from "next";
import { SupportContentCard, SupportPage } from "@/components/content/SupportPage";
import { pageContent } from "@/lib/content/pages";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Blu handles personal and order information.",
};

export default function PrivacyPage() {
  const [intro, ...rest] = pageContent.privacy.body;

  return (
    <SupportPage eyebrow="Legal" title={pageContent.privacy.title} intro={intro}>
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
