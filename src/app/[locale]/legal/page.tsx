import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getVilla } from "@/lib/data";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { legalSections } from "@/lib/legal-content";
import { pageMeta } from "@/lib/seo";
import TextPage from "@/components/TextPage";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return pageMeta(locale, "/legal", dict.footer.legal, dict.meta.legal);
}

export default async function LegalPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <TextPage title={getDictionary(locale).titles.legal} sections={legalSections(locale, await getVilla())} />;
}
