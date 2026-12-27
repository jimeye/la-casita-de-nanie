import type { Metadata } from "next";
import { locales, type Locale } from "./i18n/locales";

const ogLocale: Record<Locale, string> = { fr: "fr_FR", en: "en_GB", es: "es_ES" };

export function pageMeta(locale: Locale, path: string, title: string, description: string): Metadata {
  const fullTitle = title.includes("La Casita de Nanie") ? title : `${title} — La Casita de Nanie, Ibiza`;
  return {
    title: fullTitle,
    description,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}${path}`])),
    },
    openGraph: {
      title: fullTitle,
      description,
      url: `/${locale}${path}`,
      siteName: "La Casita de Nanie",
      locale: ogLocale[locale],
      type: "website",
      images: [{ url: "/og", width: 1200, height: 630, alt: "La Casita de Nanie, Ibiza" }],
    },
    twitter: { card: "summary_large_image" },
  };
}
