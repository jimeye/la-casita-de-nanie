import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getGallery, getListings } from "@/lib/data";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { pageMeta } from "@/lib/seo";
import GalleryGrid from "@/components/GalleryGrid";
import PageHeading from "@/components/PageHeading";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return pageMeta(locale, "/gallery", dict.gallery.title, dict.meta.gallery);
}

export default async function GalleryPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const [gallery, listings] = await Promise.all([getGallery(), getListings()]);

  return (
    <div className="pb-28">
      <PageHeading title={dict.titles.gallery} intro={dict.gallery.subtitle} />
      <div className="px-5 md:px-10">
        <GalleryGrid
          images={[...gallery].sort((a, b) => a.order - b.order)}
          listings={[...listings].sort((a, b) => a.order - b.order)}
          locale={locale}
          dict={dict}
        />
      </div>
    </div>
  );
}
