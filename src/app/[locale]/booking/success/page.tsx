import Link from "next/link";
import { getBookings } from "@/lib/data";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import { notFound } from "next/navigation";
import { retrieveStripeSession } from "@/lib/payments/stripe";
import { getRevolutOrder } from "@/lib/payments/revolut";
import { markBookingPaid } from "@/lib/booking-confirm";
import Kicker from "@/components/Kicker";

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

  let booking = bookingId ? (await getBookings()).find((b) => b.id === bookingId) : undefined;

  if (booking && booking.paymentStatus !== "paid") {
    try {
      if (sessionId) {
        const session = await retrieveStripeSession(sessionId);
        if (session.payment_status === "paid") {
          booking = (await markBookingPaid(booking.id, "stripe", sessionId)) || booking;
        }
      } else if (orderId) {
        const order = await getRevolutOrder(orderId);
        if (order.state === "COMPLETED") {
          booking = (await markBookingPaid(booking.id, "revolut", orderId)) || booking;
        }
      }
    } catch (error) {
      console.error("Success page confirmation error:", error);
    }
  }

  return (
    <div className="mx-auto max-w-lg px-5 py-28 text-center">
      <Kicker>La Casita de Nanie</Kicker>
      <h1 className="text-3xl font-serif mb-4">{dict.success.title}</h1>
      <p className="text-ink/70 mb-10">{dict.success.text}</p>

      {booking && (
        <div className="border border-black/10 p-6 text-sm text-left mb-10 space-y-1.5">
          <Row label="—" value={booking.listingName} />
          <Row label={dict.booking.checkin} value={booking.checkIn} />
          <Row label={dict.booking.checkout} value={booking.checkOut} />
          <Row label={dict.booking.total} value={`${booking.totalAmount} ${booking.currency}`} />
          <Row label={dict.booking.deposit} value={`${booking.depositAmount} ${booking.currency}`} accent />
        </div>
      )}

      <Link href={`/${l}`} className="inline-block rounded-full bg-terracotta text-white px-8 py-3 text-sm hover:bg-terracotta-dark transition-colors">
        {dict.success.backHome}
      </Link>
    </div>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`flex justify-between ${accent ? "text-terracotta" : "text-ink/70"}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
