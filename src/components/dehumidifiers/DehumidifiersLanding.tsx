"use client";

import type { Product } from "@/lib/types/product";
import { DehumidifierHero } from "./DehumidifierHero";
import { LifestyleMoments } from "./LifestyleMoments";
import { ComfortExperiences } from "./ComfortExperiences";
import { ProductReveal } from "./ProductReveal";
import { BetterWay } from "./BetterWay";
import { ProductSelector } from "./ProductSelector";
import { DehumidifierFAQ } from "./DehumidifierFAQ";
import { FinalCTA } from "./FinalCTA";
import { StickyPurchaseBar } from "./StickyPurchaseBar";

export function DehumidifiersLanding({ products }: { products: Product[] }) {
  return (
    <div className="bg-white">
      <DehumidifierHero />
      <LifestyleMoments />
      <ComfortExperiences />
      <ProductReveal />
      <BetterWay />
      <ProductSelector products={products} />
      <DehumidifierFAQ />
      <FinalCTA />
      <StickyPurchaseBar />
    </div>
  );
}
