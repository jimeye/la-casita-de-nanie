import { getVilla, getListings } from "@/lib/data";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import { notFound } from "next/navigation";
import Kicker from "@/components/Kicker";
import BookingFlow from "@/components/booking/BookingFlow";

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
    <div className="mx-auto max-w-5xl px-5 py-20">
      <div className="text-center mb-14">
        <Kicker>La Casita de Nanie</Kicker>
        <h1 className="text-3xl md:text-4xl font-serif mb-3">{dict.booking.title}</h1>
        <p className="text-ink/60 text-sm">{dict.booking.subtitle}</p>
      </div>
      <BookingFlow
        listings={listings.sort((a, b) => a.order - b.order)}
        currency={villa.currency}
        initialListingId={initialListingId}
        dict={dict}
        locale={l}
      />
    </div>
  );
}
