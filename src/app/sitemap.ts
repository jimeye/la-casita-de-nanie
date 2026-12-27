import type { MetadataRoute } from "next";
import { getListings } from "@/lib/data";
import { getSiteUrl } from "@/lib/site-url";
import { locales } from "@/lib/i18n/locales";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const rooms = (await getListings()).map((l) => `/rooms/${l.id}`);
  const paths = ["", "/rooms", ...rooms, "/gallery", "/booking", "/contact", "/legal", "/privacy"];

  return locales.flatMap((locale) =>
    paths.map((path) => ({
      url: `${siteUrl}/${locale}${path}`,
      lastModified: new Date(),
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${siteUrl}/${l}${path}`])) },
    }))
  );
}
