import type { MetadataRoute } from "next";
import { storeConfig } from "@/lib/config/store";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/", "/checkout"],
    },
    sitemap: `${storeConfig.siteUrl}/sitemap.xml`,
  };
}
