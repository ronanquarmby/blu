import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { SectionContainer } from "@/components/ui/SectionContainer";

export default function NotFound() {
  return (
    <div className="pt-28 pb-20">
      <SectionContainer>
        <h1 className="font-display text-4xl text-blu-deep">Page not found</h1>
        <p className="mt-4 text-blu-muted">This page is unavailable or has moved.</p>
        <PrimaryButton href="/" className="mt-8">
          Back home
        </PrimaryButton>
      </SectionContainer>
    </div>
  );
}
