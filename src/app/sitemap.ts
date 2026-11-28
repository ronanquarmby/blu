import type { MetadataRoute } from "next";
import { storeConfig } from "@/lib/config/store";
import { getAllProducts } from "@/lib/catalogue";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = storeConfig.siteUrl;
  const staticRoutes = [
    "",
    "/shop",
    "/water-systems",
    "/dehumidifiers",
    "/cart",
    "/about",
    "/contact",
    "/faq",
    "/manuals",
    "/shipping-returns",
    "/warranty",
    "/privacy",
    "/terms",
  ];

  let products: Awaited<ReturnType<typeof getAllProducts>> = [];
  try {
    products = await getAllProducts();
  } catch {
    products = [];
  }

  return [
    ...staticRoutes.map((path) => ({
      url: `${base}${path || "/"}`,
      lastModified: new Date(),
    })),
    ...products.map((p) => ({
      url: `${base}/products/${p.slug}`,
      lastModified: new Date(),
    })),
  ];
}
