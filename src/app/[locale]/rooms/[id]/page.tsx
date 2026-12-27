import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getGallery, getListing, getListings, getVilla } from "@/lib/data";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { listingImages } from "@/lib/listing-images";
import { pageMeta } from "@/lib/seo";
import ListingRows from "@/components/ListingRows";
import PageHeading from "@/components/PageHeading";
import Photo from "@/components/Photo";
import Stats from "@/components/Stats";

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateStaticParams() {
  return (await getListings()).map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const listing = await getListing(id);
  if (!isLocale(locale) || !listing) return {};
  return pageMeta(locale, `/rooms/${id}`, listing.name[locale], listing.description[locale]);
}

export default async function RoomPage({ params }: Props) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const [villa, listings, gallery] = await Promise.all([getVilla(), getListings(), getGallery()]);
  const listing = listings.find((l) => l.id === id);
  if (!listing) notFound();

  const dict = getDictionary(locale);
  const images = listingImages(listing, gallery);
  const mosaic = images.slice(0, 5);
  const others = listings.filter((l) => l.id !== id).sort((a, b) => a.order - b.order);

  return (
    <div className="pb-28">
      <PageHeading title={`${listing.name[locale]}.`} intro={listing.description[locale]}>
        <div className="relative mb-8 size-44 overflow-hidden rounded-full md:size-56">
          <Photo src={images[0].url} alt="" locale={locale} sizes="224px" label={false} priority />
        </div>
      </PageHeading>

      <div className="space-y-12 px-5 md:px-10">
        <Stats
          items={[
            { value: listing.capacity, label: dict.rooms.capacity },
            { value: listing.bedrooms, label: dict.rooms.bedrooms },
            { value: listing.minNights, label: dict.rooms.minNights },
            { value: `${listing.pricePerNight} ${villa.currency}`, label: dict.rooms.price },
            { value: `${listing.cleaningFee} ${villa.currency}`, label: dict.rooms.cleaning },
          ]}
        />

        <div className="reveal grid gap-2 overflow-hidden rounded-photo md:h-[42rem] md:auto-rows-fr md:grid-cols-4">
          {mosaic.map((img, i) => (
            <div
              key={img.id}
              className={`relative aspect-[4/3] overflow-hidden md:aspect-auto ${
                mosaic.length < 5 ? "md:col-span-full" : i === 0 ? "md:col-span-2 md:row-span-2" : ""
              }`}
            >
              <Photo src={img.url} alt={img.alt} locale={locale} sizes={i === 0 ? "(min-width: 768px) 95vw, 100vw" : "(min-width: 768px) 25vw, 100vw"} />
            </div>
          ))}
        </div>

        <div className="grid gap-12 pt-8 md:grid-cols-2 md:gap-24">
          <div>
            <h2 className="title-lg !text-5xl md:!text-6xl">{dict.rooms.included}</h2>
            <ul className="mt-8 grid grid-cols-1 gap-x-8 text-lg font-light sm:grid-cols-2">
              {villa.amenities.map((a) => (
                <li key={a.fr} className="border-b border-ink/25 py-3.5">{a[locale]}</li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col items-start justify-end gap-8">
            <p className="text-lg font-light leading-relaxed md:text-2xl md:leading-[1.7]">
              {listing.type === "whole-house" ? villa.tagline[locale] : dict.home.sharedSpaces}.
            </p>
            <Link
              href={`/${locale}/booking?listing=${listing.id}`}
              className="rounded-full bg-black px-10 py-5 text-lg text-white transition-colors hover:bg-graphite"
            >
              {dict.rooms.book}
            </Link>
          </div>
        </div>

        <section className="pt-20">
          <h2 className="title-lg mb-10">{dict.rooms.others}</h2>
          <ListingRows listings={others} gallery={gallery} currency={villa.currency} locale={locale} dict={dict} />
        </section>
      </div>
    </div>
  );
}
