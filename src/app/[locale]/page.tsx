import Image from "next/image";
import Link from "next/link";
import { getVilla, getGallery, getListings } from "@/lib/data";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import { notFound } from "next/navigation";
import Kicker from "@/components/Kicker";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;

  const [villa, gallery, listings] = await Promise.all([getVilla(), getGallery(), getListings()]);
  const dict = getDictionary(l);
  const previewImages = gallery.sort((a, b) => a.order - b.order).slice(0, 6);
  const sortedListings = listings.sort((a, b) => a.order - b.order);
  const wholeHouse = listings.find((ls) => ls.type === "whole-house");

  return (
    <div>
      {/* Hero */}
      <section className="relative h-[72vh] min-h-[460px] w-full overflow-hidden">
        <Image src="/images/hero.svg" alt={villa.name} fill priority className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
        <div className="absolute inset-0 flex flex-col items-center justify-end text-center px-5 pb-20 text-white">
          <p className="uppercase tracking-[0.3em] text-xs mb-4 text-gold">{dict.hero.kicker}</p>
          <h1 className="text-5xl md:text-7xl font-serif mb-5">{villa.name}</h1>
          <div className="w-12 h-px bg-white/50 mb-5" />
          <p className="max-w-xl text-white/90 italic font-serif text-lg mb-10">{villa.tagline[l]}</p>
          <Link
            href={`/${l}/booking`}
            className="rounded-full border border-white/70 px-8 py-3 text-sm tracking-wide hover:bg-white hover:text-ink transition-colors"
          >
            {dict.hero.cta}
          </Link>
        </div>
      </section>

      {/* Quick facts */}
      <section className="mx-auto max-w-4xl px-5">
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-black/10 border-b border-black/10">
          <Fact value={villa.bedrooms} label={dict.home.bedrooms} />
          <Fact value={villa.bathrooms} label={dict.home.bathrooms} />
          <Fact value={wholeHouse?.capacity ?? "—"} label={dict.home.guests} />
          <Fact value={villa.hasPool ? "✓" : "—"} label={dict.home.pool} />
        </div>
      </section>

      {/* Description */}
      <section className="mx-auto max-w-2xl px-5 py-24 text-center">
        <Kicker>La villa</Kicker>
        <h2 className="text-3xl md:text-4xl font-serif mb-8">{dict.home.introTitle}</h2>
        <p className="text-ink/70 leading-relaxed">{villa.description[l]}</p>
      </section>

      {/* Stay options: rooms vs whole house */}
      <section className="border-t border-black/10 py-24">
        <div className="mx-auto max-w-6xl px-5">
          <div className="text-center mb-14">
            <Kicker>Séjour</Kicker>
            <h2 className="text-3xl font-serif mb-3">{dict.home.stayOptionsTitle}</h2>
            <p className="text-ink/60 text-sm max-w-md mx-auto">{dict.home.stayOptionsSubtitle}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sortedListings.map((listing) => (
              <div key={listing.id} className="border border-black/10 p-8 flex flex-col">
                <p className="text-xs uppercase tracking-[0.2em] text-terracotta mb-3">
                  {listing.type === "whole-house" ? dict.home.wholeHouseBadge : dict.home.roomBadge}
                </p>
                <h3 className="text-2xl font-serif mb-3">{listing.name[l]}</h3>
                <p className="text-sm text-ink/70 mb-6 flex-1">{listing.description[l]}</p>
                <p className="text-xs text-ink/50 mb-4">
                  {dict.home.upTo.replace("{n}", String(listing.capacity))}
                  {listing.type === "room" && ` · ${dict.home.sharedSpaces}`}
                </p>
                <div className="flex items-center justify-between">
                  <p className="text-xl font-serif">
                    {listing.pricePerNight} {villa.currency}
                    <span className="text-xs text-ink/50 font-sans"> {dict.home.perNight}</span>
                  </p>
                  <Link
                    href={`/${l}/booking?listing=${listing.id}`}
                    className="rounded-full bg-terracotta text-white px-6 py-2.5 text-sm hover:bg-terracotta-dark transition-colors"
                  >
                    {dict.home.chooseThisStay}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Amenities */}
      <section className="border-t border-black/10 py-24">
        <div className="mx-auto max-w-4xl px-5">
          <div className="text-center mb-12">
            <Kicker>{dict.home.amenitiesTitle}</Kicker>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-8 text-center">
            {villa.amenities.map((a, i) => (
              <p key={i} className="text-sm text-ink/80">
                {a[l]}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery preview */}
      <section className="border-t border-black/10 mx-auto max-w-6xl px-5 py-24">
        <div className="flex items-end justify-between mb-10">
          <div>
            <Kicker>{dict.gallery.title}</Kicker>
            <h2 className="text-2xl font-serif">{dict.home.galleryTitle}</h2>
          </div>
          <Link href={`/${l}/gallery`} className="text-terracotta text-sm hover:underline whitespace-nowrap">
            {dict.home.seeAllPhotos} →
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {previewImages.map((img) => (
            <div key={img.id} className="relative aspect-[4/3] overflow-hidden">
              <Image src={img.url} alt={img.alt} fill className="object-cover hover:scale-105 transition-transform duration-700" />
            </div>
          ))}
        </div>
      </section>

      {/* Location */}
      <section className="border-t border-black/10 mx-auto max-w-6xl px-5 py-24">
        <div className="text-center mb-10">
          <Kicker>Ibiza</Kicker>
          <h2 className="text-2xl font-serif mb-3">{dict.home.locationTitle}</h2>
          <p className="text-ink/60 text-sm">{villa.address}</p>
        </div>
        <div className="overflow-hidden aspect-[16/7] grayscale-[15%]">
          <iframe
            title="map"
            className="w-full h-full border-0"
            loading="lazy"
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${villa.lng - 0.05}%2C${villa.lat - 0.03}%2C${villa.lng + 0.05}%2C${villa.lat + 0.03}&layer=mapnik&marker=${villa.lat}%2C${villa.lng}`}
          />
        </div>
      </section>
    </div>
  );
}

function Fact({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="py-10 text-center">
      <p className="text-2xl font-serif text-terracotta">{value}</p>
      <p className="text-[11px] uppercase tracking-[0.2em] text-ink/50 mt-2">{label}</p>
    </div>
  );
}
