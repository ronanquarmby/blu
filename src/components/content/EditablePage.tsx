import { SectionContainer } from "@/components/ui/SectionContainer";

export function EditablePage({
  title,
  body,
  children,
}: {
  title: string;
  body: readonly string[];
  children?: React.ReactNode;
}) {
  return (
    <div className="pt-28 pb-20">
      <SectionContainer>
        <h1 className="font-display text-4xl md:text-5xl text-blu-deep max-w-[16ch]">
          {title}
        </h1>
        <div className="mt-8 max-w-2xl space-y-4 text-blu-muted">
          {body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        {children}
      </SectionContainer>
    </div>
  );
}
