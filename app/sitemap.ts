import type { MetadataRoute } from "next";
import { getPublishedCards } from "@/lib/cardRepository";
import { resolveSiteUrl } from "@/lib/siteUrl";

export const dynamic = "force-dynamic";

const STATIC_PATHS = ["", "/cards", "/quiz", "/methodology", "/disclosure", "/report-correction"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = resolveSiteUrl() ?? "http://localhost:3000";
  const cards = await getPublishedCards();
  return [
    ...STATIC_PATHS.map((path) => ({ url: `${siteUrl}${path}` })),
    ...cards.map((card) => ({ url: `${siteUrl}/cards/${card.slug}` })),
  ];
}
