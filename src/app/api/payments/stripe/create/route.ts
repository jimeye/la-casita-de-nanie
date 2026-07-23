import { NextResponse } from "next/server";
import { getBookings } from "@/lib/data";
import { createStripeCheckoutSession, isStripeEnabled } from "@/lib/payments/stripe";
import { paymentCreateSchema } from "@/lib/validation";
import { getSiteUrl } from "@/lib/site-url";

export async function POST(req: Request) {
  try {
    if (!isStripeEnabled()) {
      return NextResponse.json({ ok: false, error: "Stripe non configuré" }, { status: 503 });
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

    const url = await createStripeCheckoutSession(booking, getSiteUrl(), parsed.data.locale);
    return NextResponse.json({ ok: true, url });
  } catch (error) {
    console.error("Stripe create session error:", error);
    return NextResponse.json({ ok: false, error: "Erreur Stripe" }, { status: 500 });
  }
}
