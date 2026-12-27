import "server-only";
import Stripe from "stripe";
import type { Booking } from "../data-types";
import type { Payment } from "../bookings";
import { toCents } from "../pricing";

const depositLabel = { fr: "Acompte 30 %", en: "30% deposit", es: "Depósito del 30 %" };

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

export async function createStripeCheckoutSession(booking: Booking, siteUrl: string) {
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    locale: booking.locale,
    customer_email: booking.customerEmail,
    // Minimum autorisé par Stripe : 30 minutes. Reste plus court que la retenue des dates.
    expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: booking.currency.toLowerCase(),
          unit_amount: toCents(booking.depositAmount),
          product_data: {
            name: `${depositLabel[booking.locale]} - ${booking.listingName}`,
            description: `${booking.checkIn} → ${booking.checkOut} `,
          },
        },
        quantity: 1,
      },
    ],
    client_reference_id: booking.id,
    metadata: { bookingId: booking.id },
    success_url: `${siteUrl}/${booking.locale}/booking/success?booking=${booking.id}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${siteUrl}/${booking.locale}/booking/cancel?booking=${booking.id}`,
  });
  return { url: session.url, reference: session.id };
}

/** Paiement encaissé correspondant à une session, ou null. */
export function stripePayment(session: Stripe.Checkout.Session): { bookingId: string; payment: Payment } | null {
  const bookingId = session.metadata?.bookingId;
  if (!bookingId || session.payment_status !== "paid" || !session.currency) return null;
  return {
    bookingId,
    payment: { provider: "stripe", reference: session.id, amountCents: session.amount_total ?? 0, currency: session.currency },
  };
}

export async function retrieveStripeSession(sessionId: string) {
  return getStripe().checkout.sessions.retrieve(sessionId);
}

export async function expireStripeSession(sessionId: string) {
  await getStripe().checkout.sessions.expire(sessionId);
}

export function verifyStripeWebhookSignature(rawBody: string, signature: string) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new Error("STRIPE_WEBHOOK_SECRET not configured");
  return stripe.webhooks.constructEvent(rawBody, signature, secret);
}
