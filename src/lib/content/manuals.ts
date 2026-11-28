/**
 * Product manuals shown on /manuals.
 * PDFs live in `public/manuals/`. Match `productSlug` to the storefront product handle.
 */
export type ProductManualEntry = {
  productSlug: string;
  /** Public URL under /manuals/... or absolute URL */
  pdfUrl?: string | null;
  /** Optional label for the download button */
  label?: string;
};

const waterPurifierManual =
  "/manuals/Blu_Reverse_Osmosis_Water_Purifier_Manual_2026.pdf";

export const productManuals: ProductManualEntry[] = [
  {
    productSlug: "blu-4-in-1-4l",
    pdfUrl: waterPurifierManual,
    label: "View PDF",
  },
  {
    productSlug: "blu-water-chiller",
    pdfUrl: waterPurifierManual,
    label: "View PDF",
  },
  {
    productSlug: "blu-ro-100g",
    pdfUrl: waterPurifierManual,
    label: "View PDF",
  },
  {
    productSlug: "blu-ro-600g",
    pdfUrl: waterPurifierManual,
    label: "View PDF",
  },
  {
    productSlug: "blu-20l-dehumidifier",
    pdfUrl: "/manuals/Blu_20L_Dehumidifier_Manual_2026.pdf",
    label: "View PDF",
  },
  {
    productSlug: "blu-50l-dehumidifier",
    pdfUrl: "/manuals/Blu_50L_Dehumidifier_Manual_2026.pdf",
    label: "View PDF",
  },
];

export function getManualForSlug(slug: string): ProductManualEntry | undefined {
  return productManuals.find((entry) => entry.productSlug === slug);
}
