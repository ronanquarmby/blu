import { FullscreenHero } from "@/components/home/FullscreenHero";
import { WaterSystemShowcase } from "@/components/home/WaterSystemShowcase";
import { DehumidifierShowcase } from "@/components/home/DehumidifierShowcase";
import { FiltersShowcase } from "@/components/home/FiltersShowcase";
import { BrandBenefits } from "@/components/home/BrandBenefits";
import { seo } from "@/lib/seo/metadata";

export const metadata = seo.home;

export default function HomePage() {
  return (
    <div className="bg-blu-deep">
      <FullscreenHero />
      {/* Soft white seams so slide fades meet without navy peeking through */}
      <div className="relative -mt-px h-px bg-white/40" aria-hidden />
      <WaterSystemShowcase />
      <div className="relative -mt-px h-px bg-white/40" aria-hidden />
      <DehumidifierShowcase />
      <div className="relative -mt-px h-px bg-white/40" aria-hidden />
      <FiltersShowcase />
      <BrandBenefits />
    </div>
  );
}
