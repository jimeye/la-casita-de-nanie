import { getGallery } from "@/lib/data";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import { notFound } from "next/navigation";
import GalleryGrid from "@/components/GalleryGrid";
import Kicker from "@/components/Kicker";

export default async function GalleryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale as Locale);
  const gallery = (await getGallery()).sort((a, b) => a.order - b.order);

  return (
    <div className="mx-auto max-w-6xl px-5 py-20">
      <div className="text-center mb-12">
        <Kicker>La Casita de Nanie</Kicker>
        <h1 className="text-3xl md:text-4xl font-serif mb-3">{dict.gallery.title}</h1>
        <p className="text-ink/60 text-sm">{dict.gallery.subtitle}</p>
      </div>
      <GalleryGrid images={gallery} />
    </div>
  );
}
