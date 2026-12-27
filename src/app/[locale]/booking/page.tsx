import type { Metadata } from "next";
import { getVilla, getListings } from "@/lib/data";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import { notFound } from "next/navigation";
import { pageMeta } from "@/lib/seo";
import PageHeading from "@/components/PageHeading";
import BookingFlow from "@/components/booking/BookingFlow";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return pageMeta(locale, "/booking", dict.nav.booking, dict.meta.booking);
}

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ listing?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;
  const dict = getDictionary(l);
  const [villa, listings] = await Promise.all([getVilla(), getListings()]);
  const { listing: initialListingId } = await searchParams;

  return (
    <div className="pb-28">
      <PageHeading title={dict.titles.booking} intro={dict.booking.subtitle} />
      <div className="mx-auto max-w-6xl px-5 md:px-10">
      <BookingFlow
        listings={listings.sort((a, b) => a.order - b.order)}
        currency={villa.currency}
        initialListingId={initialListingId}
        dict={dict}
        locale={l}
      />
      </div>
    </div>
  );
}
