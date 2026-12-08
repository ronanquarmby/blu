"use client";

import type { Product } from "@/lib/types/product";
import { FiltersHero } from "./FiltersHero";
import { WhyFiltration } from "./WhyFiltration";
import { CartridgePlan } from "./CartridgePlan";
import { FilterOffer } from "./FilterOffer";
import { FiltersFAQ } from "./FiltersFAQ";
import { FinalCTA } from "./FinalCTA";
import { StickyPurchaseBar } from "./StickyPurchaseBar";

export function FiltersLanding({ product }: { product: Product | null }) {
  return (
    <div className="bg-white">
      <FiltersHero />
      <WhyFiltration />
      <CartridgePlan />
      <FilterOffer product={product} />
      <FiltersFAQ />
      <FinalCTA />
      <StickyPurchaseBar />
    </div>
  );
}
