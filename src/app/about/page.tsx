import Image from "next/image";
import { SupportContentCard, SupportPage } from "@/components/content/SupportPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageContent } from "@/lib/content/pages";
import { seo } from "@/lib/seo/metadata";
import { breadcrumbSchema, graph } from "@/lib/seo/schema";

export const metadata = seo.about;

const crumbs = [
  { name: "Home", href: "/" },
  { name: "Our Story", href: "/about" },
];

/** Optional story imagery — drop files in /public/about/ and set paths here when ready. */
const storyImages: Record<string, { src: string; alt: string } | null> = {
  origin: null, // e.g. { src: "/about/family.jpg", alt: "The Blu family" }
  purpose: null, // e.g. { src: "/about/kitchen.jpg", alt: "Blu in the kitchen" }
  presence: null, // e.g. { src: "/about/johannesburg.jpg", alt: "Blu in Johannesburg" }
};

export default function AboutPage() {
  const about = pageContent.about;

  return (
    <SupportPage eyebrow="Brand" title={about.title} intro={about.intro} crumbs={crumbs}>
      <JsonLd data={graph(breadcrumbSchema(crumbs))} />
      <div className="grid gap-6 md:gap-8">
        <SupportContentCard className="text-center">
          <p className="font-display text-2xl text-blu-deep md:text-3xl">{about.slogan}</p>
          <p className="mt-3 text-sm text-blu-muted">
            A family brand for modern South African living.
          </p>
        </SupportContentCard>

        {about.sections.map((section) => {
          const image = storyImages[section.id];
          return (
            <SupportContentCard key={section.id}>
              {image ? (
                <div className="relative mb-6 aspect-[16/9] overflow-hidden rounded-2xl bg-[#edf3f7]">
                  <Image src={image.src} alt={image.alt} fill className="object-cover" sizes="768px" />
                </div>
              ) : (
                <div
                  className="mb-6 flex aspect-[16/9] items-center justify-center rounded-2xl bg-[#edf3f7] px-6 text-center"
                  aria-hidden
                >
                  <p className="text-xs uppercase tracking-[0.16em] text-blu-muted/80">
                    Image coming soon
                  </p>
                </div>
              )}
              <h2 className="font-display text-2xl text-blu-deep">{section.title}</h2>
              <div className="mt-4 space-y-4 text-[0.95rem] leading-relaxed text-blu-muted">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </SupportContentCard>
          );
        })}

        <SupportContentCard className="text-center">
          <p className="text-[0.95rem] leading-relaxed text-blu-muted">
            From our base in Johannesburg to doorsteps across South Africa, Blu exists to bring
            clearer water moments and fresher indoor air into the places people gather, rest, and
            work — at home and in hospitality.
          </p>
        </SupportContentCard>
      </div>
    </SupportPage>
  );
}
