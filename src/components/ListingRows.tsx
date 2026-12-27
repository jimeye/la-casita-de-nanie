import Link from "next/link";
import type { GalleryImage, Listing } from "@/lib/data-types";
import type { Locale } from "@/lib/i18n/locales";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { listingImages } from "@/lib/listing-images";
import Photo from "./Photo";

export default function ListingRows({
  listings,
  gallery,
  currency,
  locale,
  dict,
}: {
  listings: Listing[];
  gallery: GalleryImage[];
  currency: string;
  locale: Locale;
  dict: Dictionary;
}) {
  return (
    <ul className="border-t border-ink/35">
      {listings.map((l) => {
        const cover = listingImages(l, gallery)[0];
        return (
          <li key={l.id} className="border-b border-ink/35">
            <Link
              href={`/${locale}/rooms/${l.id}`}
              className="group grid gap-x-8 gap-y-3 py-7 md:grid-cols-[1fr_auto_14rem_9rem] md:items-center md:py-9"
            >
              <span className="font-serif text-4xl leading-tight transition-[translate] duration-500 ease-out-soft group-hover:md:translate-x-4 md:text-6xl">
                {l.name[locale]}
              </span>
              <span className="relative h-24 w-full overflow-hidden rounded-full transition-[width] duration-700 ease-out-soft md:w-0 md:group-hover:w-52 md:group-focus-visible:w-52">
                {cover && <Photo src={cover.url} alt="" locale={locale} sizes="(min-width: 768px) 208px, 90vw" label={false} />}
              </span>
              <span className="text-base font-light">
                {l.type === "whole-house" ? dict.home.wholeHouseBadge : dict.home.roomBadge}
                <br />
                {dict.home.upTo.replace("{n}", String(l.capacity))}
              </span>
              <span className="text-lg md:text-right">
                {l.pricePerNight} {currency}
                <span className="block text-sm font-light">{dict.rooms.price}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
