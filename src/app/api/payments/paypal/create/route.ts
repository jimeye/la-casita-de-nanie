import { NextResponse } from "next/server";
import { getBookings, updateBooking } from "@/lib/data";
import { createPaypalOrder, isPaypalEnabled } from "@/lib/payments/paypal";
import { paymentCreateSchema } from "@/lib/validation";
import { getSiteUrl } from "@/lib/site-url";

export async function POST(req: Request) {
  try {
    if (!isPaypalEnabled()) {
      return NextResponse.json({ ok: false, error: "PayPal non configuré" }, { status: 503 });
    }
    const body = await req.json();
    const parsed = paymentCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "Données invalides" }, { status: 400 });
    }

    const bookings = await getBookings();
    const booking = bookings.find((b) => b.id === parsed.data.bookingId);
    if (!booking) {
      return NextResponse.json({ ok: false, error: "Réservation introuvable" }, { status: 404 });
    }

    const { orderId, approveUrl } = await createPaypalOrder(booking, getSiteUrl(), parsed.data.locale);
    if (!approveUrl) {
      return NextResponse.json({ ok: false, error: "Lien PayPal indisponible" }, { status: 500 });
    }
    await updateBooking(booking.id, { paymentProvider: "paypal", paymentReference: orderId });
    return NextResponse.json({ ok: true, url: approveUrl });
  } catch (error) {
    console.error("PayPal create order error:", error);
    return NextResponse.json({ ok: false, error: "Erreur PayPal" }, { status: 500 });
  }
}
