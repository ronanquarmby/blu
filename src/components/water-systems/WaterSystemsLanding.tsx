"use client";

import type { Product } from "@/lib/types/product";
import { WaterHero } from "./WaterHero";
import { LifestyleMoments } from "./LifestyleMoments";
import { WaterExperiences } from "./WaterExperiences";
import { ProductReveal } from "./ProductReveal";
import { BetterWay } from "./BetterWay";
import { ProductSelector } from "./ProductSelector";
import { WaterFAQ } from "./WaterFAQ";
import { FinalCTA } from "./FinalCTA";
import { StickyPurchaseBar } from "./StickyPurchaseBar";

export function WaterSystemsLanding({
  products,
  addonProducts,
  kitProducts,
}: {
  products: Product[];
  addonProducts: Product[];
  kitProducts: Product[];
}) {
  return (
    <div className="bg-white">
      <WaterHero />
      <LifestyleMoments />
      <WaterExperiences />
      <ProductReveal />
      <BetterWay />
      <ProductSelector
        products={products}
        addonProducts={addonProducts}
        kitProducts={kitProducts}
      />
      <WaterFAQ />
      <FinalCTA />
      <StickyPurchaseBar />
    </div>
  );
}
