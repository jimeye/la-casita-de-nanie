import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getVilla, getGallery, getListings } from "@/lib/data";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { pageMeta } from "@/lib/seo";
import { todo } from "@/lib/todo";
import AmenityGrid from "@/components/AmenityGrid";
import GalleryGrid from "@/components/GalleryGrid";
import ListingRows from "@/components/ListingRows";
import Photo from "@/components/Photo";
import Stats from "@/components/Stats";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMeta(locale, "", "La Casita de Nanie — Ibiza", getDictionary(locale).meta.home);
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const [villa, allImages, allListings] = await Promise.all([getVilla(), getGallery(), getListings()]);
  const dict = getDictionary(locale);
  const gallery = [...allImages].sort((a, b) => a.order - b.order);
  const listings = [...allListings].sort((a, b) => a.order - b.order);
  const wholeHouse = listings.find((l) => l.type === "whole-house");
  const firstRoom = listings.find((l) => l.type === "room");

  // Première photo de la galerie, sauf tant que ce sont les visuels d'attente
  const cover = gallery[0] && !gallery[0].url.startsWith("/images/placeholder-") ? gallery[0].url : "/images/hero.svg";
  const [firstSentence, ...others] = villa.description[locale].split(/(?<=\.)\s+/);

  return (
    <>
      <section className="flex h-svh flex-col items-center justify-center px-5 pb-[8vh] text-center">
        <h1 className="flex flex-col items-center text-black">
          <span className="font-sans text-[clamp(2.4rem,7vw,6.25rem)] font-extrabold leading-[1.2] tracking-[-0.045em]">
            {dict.hero.line1}
          </span>
          <span className="font-serif text-[clamp(6rem,13vw,11.25rem)] italic leading-none">{dict.hero.line2}</span>
        </h1>
      </section>

      <div className="arch relative">
        <Photo src={cover} alt={villa.name} locale={locale} sizes="100vw" priority label={false} />
      </div>
      {cover === "/images/hero.svg" && (
        <p className="px-5 pt-4 text-center text-sm">{todo(locale, `${dict.todo.photo} « ${villa.name} »`)}</p>
      )}

      <section className="px-5 pt-24 md:px-10 md:pt-28">
        <h2 className="title-xl blend">{dict.titles.house}</h2>
        <div className="mt-10 grid gap-10 text-lg font-light leading-[1.7] md:mt-14 md:grid-cols-2 md:gap-24 md:px-4 md:text-2xl md:leading-[1.7]">
          <p className="reveal">{firstSentence}</p>
          <div className="reveal">
            <p>{others.join(" ")}</p>
            <div className="mt-10 flex flex-wrap gap-5">
              {firstRoom && <Pill href={`/${locale}/rooms`} image="/images/placeholder-bedroom.svg">{dict.titles.roomsPill}</Pill>}
              {wholeHouse && <Pill href={`/${locale}/rooms/${wholeHouse.id}`} image="/images/placeholder-exterior.svg">{dict.titles.housePill}</Pill>}
            </div>
          </div>
        </div>
        <div className="reveal mt-20">
          <Stats
            items={[
              { value: villa.bedrooms, label: dict.home.bedrooms },
              { value: villa.bathrooms, label: dict.home.bathrooms },
              ...(wholeHouse ? [{ value: wholeHouse.capacity, label: dict.home.guests }] : []),
              ...(villa.hasPool ? [{ value: 1, label: dict.home.pool }] : []),
            ]}
          />
        </div>
      </section>

      <section data-dark className="px-5 pt-28 md:px-10 md:pt-44">
        <h2 className="title-xl blend mb-12 text-right md:mb-16">{dict.titles.gallery}</h2>
        <GalleryGrid images={gallery} listings={listings} locale={locale} dict={dict} limit={6} />
        <div className="py-16 text-center">
          <Link href={`/${locale}/gallery`} className="inline-block rounded-full border border-current px-9 py-4 text-lg transition-opacity hover:opacity-70">
            {dict.home.seeAllPhotos}
          </Link>
        </div>
      </section>

      <section className="px-5 pt-28 md:px-10 md:pt-36">
        <h2 className="title-xl blend mb-12 md:mb-16">{dict.titles.rooms}</h2>
        <ListingRows listings={listings} gallery={gallery} currency={villa.currency} locale={locale} dict={dict} />
      </section>

      <section className="px-5 pb-28 pt-28 text-center md:px-10 md:pt-44">
        <h2 className="title-xl blend mb-14 max-w-full">{dict.titles.amenities}</h2>
        <div className="reveal">
          <AmenityGrid amenities={villa.amenities} locale={locale} />
        </div>
        <Link
          href={`/${locale}/booking`}
          className="mt-20 inline-block rounded-full bg-black px-12 py-5 text-xl text-white transition-colors hover:bg-graphite"
        >
          {dict.home.ctaBook}
        </Link>
      </section>
    </>
  );
}

function Pill({ href, image, children }: { href: string; image: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="flex h-[84px] min-w-[170px] items-center justify-center rounded-full bg-cover bg-center px-8 font-serif text-[1.9rem] leading-none text-white transition-transform duration-500 ease-out-soft hover:scale-105"
      style={{ backgroundImage: `linear-gradient(rgb(0 0 0 / .62), rgb(0 0 0 / .62)), url(${image})` }}
    >
      {children}
    </Link>
  );
}
