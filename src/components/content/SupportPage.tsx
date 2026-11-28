import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { SectionContainer } from "@/components/ui/SectionContainer";
import type { Crumb } from "@/lib/seo/schema";

export function SupportPage({
  eyebrow = "Support",
  title,
  intro,
  crumbs,
  children,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  crumbs?: Crumb[];
  children: React.ReactNode;
}) {
  return (
    <div className="bg-[#F4F7FA] pb-24 pt-36 md:pb-28 md:pt-44">
      <SectionContainer wide>
        {crumbs && (
          <div className="mx-auto mb-8 flex max-w-3xl justify-center">
            <Breadcrumbs items={crumbs} />
          </div>
        )}
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-blu-muted">
            {eyebrow}
          </p>
          <h1 className="mt-3 font-display text-4xl text-blu-deep md:text-5xl">{title}</h1>
          {intro && (
            <p className="mx-auto mt-4 max-w-xl text-blu-muted">{intro}</p>
          )}
        </div>
        <div className="mx-auto mt-12 max-w-3xl md:mt-14">{children}</div>
      </SectionContainer>
    </div>
  );
}

export function SupportContentCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-blu-border/80 bg-white/80 p-6 shadow-sm md:p-8 ${className}`}
    >
      {children}
    </div>
  );
}
