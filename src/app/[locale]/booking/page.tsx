import { getVilla } from "@/lib/data";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import { notFound } from "next/navigation";
import Kicker from "@/components/Kicker";
import BookingFlow from "@/components/booking/BookingFlow";

export default async function BookingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;
  const dict = getDictionary(l);
  const villa = await getVilla();

  return (
    <div className="mx-auto max-w-5xl px-5 py-20">
      <div className="text-center mb-14">
        <Kicker>La Casita de Nanie</Kicker>
        <h1 className="text-3xl md:text-4xl font-serif mb-3">{dict.booking.title}</h1>
        <p className="text-ink/60 text-sm">{dict.booking.subtitle}</p>
      </div>
      <BookingFlow
        villa={{
          pricePerNight: villa.pricePerNight,
          cleaningFee: villa.cleaningFee,
          depositPercent: villa.depositPercent,
          minNights: villa.minNights,
          maxGuests: villa.maxGuests,
          currency: villa.currency,
        }}
        dict={dict}
        locale={l}
      />
    </div>
  );
}
