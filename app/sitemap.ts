import type { MetadataRoute } from "next";

const baseUrl = process.env.NEXT_PUBLIC_MAIN_WEB_BASE_URL || "https://sge.org.in";

interface RouteConfig {
  path: string;
  priority: number;
  changeFrequency: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
}

const routes: RouteConfig[] = [
  { path: "", priority: 1.0, changeFrequency: "daily" },
  { path: "/services", priority: 0.9, changeFrequency: "weekly" },
  { path: "/pricing", priority: 0.9, changeFrequency: "weekly" },
  { path: "/about-platform", priority: 0.9, changeFrequency: "weekly" },
  { path: "/academy", priority: 0.9, changeFrequency: "weekly" },
  { path: "/capabilities", priority: 0.9, changeFrequency: "weekly" },
  { path: "/contact", priority: 0.85, changeFrequency: "weekly" },
  { path: "/projects", priority: 0.85, changeFrequency: "weekly" },
  { path: "/listings", priority: 0.85, changeFrequency: "weekly" },
  { path: "/about", priority: 0.8, changeFrequency: "monthly" },
  { path: "/team", priority: 0.8, changeFrequency: "monthly" },
  { path: "/clients", priority: 0.8, changeFrequency: "monthly" },
  { path: "/activity", priority: 0.8, changeFrequency: "weekly" },
  { path: "/compliance", priority: 0.8, changeFrequency: "monthly" },
  { path: "/accessibility", priority: 0.75, changeFrequency: "monthly" },
  { path: "/blog", priority: 0.75, changeFrequency: "weekly" },
  { path: "/careers", priority: 0.7, changeFrequency: "monthly" },
  { path: "/partner", priority: 0.7, changeFrequency: "monthly" },
  { path: "/bucket", priority: 0.7, changeFrequency: "monthly" },
  { path: "/search", priority: 0.6, changeFrequency: "weekly" },
  { path: "/help", priority: 0.6, changeFrequency: "monthly" },
  { path: "/help/account-recovery", priority: 0.5, changeFrequency: "monthly" },
  { path: "/help/password-reset", priority: 0.5, changeFrequency: "monthly" },
  { path: "/help/complaints", priority: 0.5, changeFrequency: "monthly" },
  { path: "/privacy", priority: 0.4, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.4, changeFrequency: "yearly" },
  { path: "/delete-account", priority: 0.3, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return routes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
