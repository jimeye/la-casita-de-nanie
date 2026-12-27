import { NextResponse } from "next/server";
import { stripePayment, verifyStripeWebhookSignature } from "@/lib/payments/stripe";
import { markBookingPaid } from "@/lib/bookings";
import type Stripe from "stripe";

export async function POST(req: Request) {
  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ ok: false, error: "Missing signature" }, { status: 400 });
  }

  const rawBody = await req.text();

  let event: Stripe.Event;
  try {
    event = verifyStripeWebhookSignature(rawBody, signature);
  } catch (error) {
    console.error("Stripe webhook signature error:", error);
    return NextResponse.json({ ok: false, error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const paid = stripePayment(event.data.object);
    if (paid) await markBookingPaid(paid.bookingId, paid.payment);
  }

  return NextResponse.json({ ok: true });
}
