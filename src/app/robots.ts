import type { MetadataRoute } from "next";
import { storeConfig } from "@/lib/config/store";

const privatePaths = ["/admin", "/api/", "/checkout", "/cart"];

/** Assistants and answer engines may read the public site. */
const assistantAgents = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "ClaudeBot",
  "Claude-SearchBot",
  "anthropic-ai",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: privatePaths },
      ...assistantAgents.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow: privatePaths,
      })),
    ],
    sitemap: `${storeConfig.siteUrl}/sitemap.xml`,
    host: storeConfig.siteUrl,
  };
}
