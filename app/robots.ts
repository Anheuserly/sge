import type { MetadataRoute } from "next";

const baseUrl = process.env.NEXT_PUBLIC_MAIN_WEB_BASE_URL || "https://sge.org.in";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/"],
      },
      {
        // Explicitly enable modern AI search crawlers & answer engines
        userAgent: [
          "Google-Extended",
          "Googlebot",
          "GPTBot",
          "OAI-SearchBot",
          "PerplexityBot",
          "ClaudeBot",
          "anthropic-ai",
          "Applebot",
          "Bingbot",
        ],
        allow: "/",
        disallow: ["/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
