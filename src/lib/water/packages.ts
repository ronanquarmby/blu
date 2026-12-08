/**
 * Discounted water-system packages.
 * Leave priceMinor null until the package price is confirmed.
 * Build-your-own stays at each item's own price.
 */
export type WaterPackagePiece = {
  id: string;
  label: string;
  productIds: string[];
};

const sharedPieces: WaterPackagePiece[] = [
  { id: "tap", label: "Smart Tap", productIds: ["blu-smart-faucet"] },
  { id: "filter", label: "RO filter", productIds: ["blu-filter-100g", "blu-filter-600g"] },
  {
    id: "cartridges",
    label: "Starter cartridges",
    productIds: ["blu-cartridge-ppc", "blu-cartridge-ro", "blu-cartridge-t33"],
  },
];

export type WaterPackageDeal = {
  id: string;
  productId: string;
  priceMinor: number | null;
  includes: WaterPackagePiece[];
};

export const waterPackageDeals: WaterPackageDeal[] = [
  {
    id: "pkg-4in1",
    productId: "blu-4in1-4l",
    priceMinor: null,
    includes: [
      { id: "system", label: "System", productIds: ["blu-4in1-4l"] },
      ...sharedPieces,
    ],
  },
  {
    id: "pkg-2in1",
    productId: "blu-2in1",
    priceMinor: null,
    includes: [
      { id: "system", label: "System", productIds: ["blu-2in1"] },
      ...sharedPieces,
    ],
  },
  {
    id: "pkg-chiller",
    productId: "blu-water-chiller",
    priceMinor: null,
    includes: [
      { id: "system", label: "System", productIds: ["blu-water-chiller"] },
      ...sharedPieces,
    ],
  },
];

export function waterPackageById(id: string) {
  return waterPackageDeals.find((deal) => deal.id === id) ?? null;
}
