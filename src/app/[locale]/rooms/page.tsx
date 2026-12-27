import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getGallery, getListings, getVilla } from "@/lib/data";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { pageMeta } from "@/lib/seo";
import ListingRows from "@/components/ListingRows";
import PageHeading from "@/components/PageHeading";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return pageMeta(locale, "/rooms", dict.nav.rooms, dict.meta.rooms);
}

export default async function RoomsPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const [villa, listings, gallery] = await Promise.all([getVilla(), getListings(), getGallery()]);

  return (
    <div className="pb-28">
      <PageHeading title={dict.titles.rooms} intro={dict.rooms.intro} />
      <div className="px-5 md:px-10">
        <h2 className="sr-only">{dict.home.stayOptionsTitle}</h2>
        <ListingRows
          listings={[...listings].sort((a, b) => a.order - b.order)}
          gallery={gallery}
          currency={villa.currency}
          locale={locale}
          dict={dict}
        />
      </div>
    </div>
  );
}
