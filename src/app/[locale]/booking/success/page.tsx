import type { Metadata } from "next";
import Link from "next/link";
import { getBooking, getSettings } from "@/lib/data";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import { notFound } from "next/navigation";
import { retrieveStripeSession, stripePayment } from "@/lib/payments/stripe";
import { getRevolutPayment } from "@/lib/payments/revolut";
import { markBookingPaid } from "@/lib/bookings";
import { holdsDates } from "@/lib/availability";
import { bookingRef, transferRows } from "@/lib/email-templates";
import PageHeading from "@/components/PageHeading";

export const metadata: Metadata = { robots: { index: false } };

export default async function BookingSuccessPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ booking?: string; session_id?: string; order?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;
  const dict = getDictionary(l);
  const { booking: bookingId, session_id: sessionId, order: orderId } = await searchParams;

  let booking = bookingId ? await getBooking(bookingId) : null;
  if (!booking) notFound();

  // Le webhook peut arriver après le client : on vérifie aussi le paiement ici
  if (booking.paymentStatus === "pending") {
    try {
      const paid = sessionId
        ? stripePayment(await retrieveStripeSession(sessionId))
        : orderId
          ? await getRevolutPayment(orderId)
          : null;
      if (paid?.bookingId === booking.id) booking = (await markBookingPaid(booking.id, paid.payment)) ?? booking;
    } catch (error) {
      console.error("Success page confirmation error:", error);
    }
  }

  const confirmed = booking.status === "confirmed" && booking.paymentStatus === "paid";
  const unpaidTransfer = booking.paymentProvider === "transfer" && booking.paymentStatus === "pending" && !confirmed;
  const { bank } = await getSettings();
  const instructions = unpaidTransfer && bank && holdsDates(booking) ? transferRows(booking, bank) : null;
  const [title, text] = confirmed
    ? [dict.success.title, dict.success.text]
    : instructions
      ? [dict.success.transferTitle, dict.success.transferText]
    : unpaidTransfer
      ? [dict.success.expiredTitle, dict.success.expiredText]
    : booking.needsReview
      ? [dict.success.reviewTitle, dict.success.reviewText]
      : [dict.success.pendingTitle, dict.success.pendingText];
  const date = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(l, { dateStyle: "long", timeZone: "UTC" });
  const money = (n: number) => new Intl.NumberFormat(l, { style: "currency", currency: booking.currency }).format(n);

  return (
    <div className="mx-auto max-w-4xl px-5 pb-28 text-center">
      <PageHeading title={title} intro={text} />

      {instructions && (
        <div className="mx-auto mb-10 max-w-lg space-y-2 rounded-photo border border-ink/35 p-6 text-left">
          <p className="mb-3 text-3xl font-serif">{booking.listingName}</p>
          {instructions.map(([label, value]) => (
            <Row key={label} label={label} value={value} />
          ))}
          <Row label={dict.booking.remaining} value={money(booking.balanceAmount)} />
        </div>
      )}

      {confirmed && (
        <div className="mx-auto mb-10 max-w-lg space-y-2 rounded-photo border border-ink/35 p-6 text-left">
          <p className="mb-3 text-3xl font-serif">{booking.listingName}</p>
          <Row label={dict.booking.checkin} value={date(booking.checkIn)} />
          <Row label={dict.booking.checkout} value={date(booking.checkOut)} />
          <Row label={dict.booking.total} value={money(booking.totalAmount)} />
          <Row label={dict.booking.depositPaid} value={money(booking.depositAmount)} />
          <Row label={dict.booking.remaining} value={money(booking.balanceAmount)} />
          <Row label={dict.booking.reference} value={bookingRef(booking)} />
        </div>
      )}

      <Link href={`/${l}`} className="inline-block rounded-full bg-terracotta text-white px-10 py-4 hover:bg-terracotta-dark transition-colors">
        {dict.success.backHome}
      </Link>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span>{label}</span>
      <span className="text-right">{value}</span>
    </div>
  );
}
