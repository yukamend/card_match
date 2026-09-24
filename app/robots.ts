import type { MetadataRoute } from "next";
import { resolveSiteUrl } from "@/lib/siteUrl";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = resolveSiteUrl() ?? "http://localhost:3000";
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/cms-api", "/api", "/results"] },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
