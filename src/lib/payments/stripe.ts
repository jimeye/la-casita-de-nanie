import "server-only";
import Stripe from "stripe";
import type { Booking } from "../data-types";

let stripeClient: Stripe | null = null;

export function isStripeEnabled() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

function getStripe(): Stripe {
  if (!stripeClient) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("STRIPE_SECRET_KEY not configured");
    stripeClient = new Stripe(key);
  }
  return stripeClient;
}

export async function createStripeCheckoutSession(booking: Booking, siteUrl: string, locale: string) {
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: booking.currency.toLowerCase(),
          unit_amount: Math.round(booking.depositAmount * 100),
          product_data: {
            name: "Acompte de réservation - La Casita de Nanie",
            description: `${booking.checkIn} → ${booking.checkOut} (${booking.nights} nuits)`,
          },
        },
        quantity: 1,
      },
    ],
    client_reference_id: booking.id,
    metadata: { bookingId: booking.id },
    success_url: `${siteUrl}/${locale}/booking/success?booking=${booking.id}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${siteUrl}/${locale}/booking/cancel?booking=${booking.id}`,
  });
  return session.url;
}

export async function retrieveStripeSession(sessionId: string) {
  const stripe = getStripe();
  return stripe.checkout.sessions.retrieve(sessionId);
}

export function verifyStripeWebhookSignature(rawBody: string, signature: string) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new Error("STRIPE_WEBHOOK_SECRET not configured");
  return stripe.webhooks.constructEvent(rawBody, signature, secret);
}
