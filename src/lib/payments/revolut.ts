import "server-only";
import type { Booking } from "../data-types";
import type { Payment } from "../bookings";
import { toCents } from "../pricing";

const REVOLUT_MODE = process.env.REVOLUT_MODE === "live" ? "live" : "sandbox";
const REVOLUT_API_BASE =
  REVOLUT_MODE === "live"
    ? "https://merchant.revolut.com/api/1.0"
    : "https://sandbox-merchant.revolut.com/api/1.0";

export function isRevolutEnabled() {
  return Boolean(process.env.REVOLUT_API_KEY);
}

export function getRevolutEmbedUrl() {
  return REVOLUT_MODE === "live"
    ? "https://merchant.revolut.com/embed.js"
    : "https://sandbox-merchant.revolut.com/embed.js";
}

export function getRevolutMode() {
  return REVOLUT_MODE;
}

export async function createRevolutOrder(booking: Booking) {
  const apiKey = process.env.REVOLUT_API_KEY;
  if (!apiKey) throw new Error("REVOLUT_API_KEY not configured");

  const res = await fetch(`${REVOLUT_API_BASE}/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: toCents(booking.depositAmount),
      currency: booking.currency,
      capture_mode: "AUTOMATIC",
      merchant_order_ext_ref: booking.id,
      description: `Acompte - ${booking.listingName} (${booking.checkIn} → ${booking.checkOut})`,
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Revolut create order failed: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as { id: string; public_id: string };
  return { orderId: data.id, publicId: data.public_id };
}

/** Relit la commande chez Revolut : on ne se fie jamais au contenu du webhook ni à l'adresse de retour. */
export async function getRevolutPayment(orderId: string): Promise<{ bookingId: string; payment: Payment } | null> {
  const apiKey = process.env.REVOLUT_API_KEY;
  if (!apiKey) throw new Error("REVOLUT_API_KEY not configured");
  const res = await fetch(`${REVOLUT_API_BASE}/orders/${encodeURIComponent(orderId)}`, {
    headers: { Authorization: `Bearer ${apiKey}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Revolut get order failed: ${res.status}`);
  const order = (await res.json()) as {
    state: string;
    merchant_order_ext_ref?: string;
    order_amount?: { value: number; currency: string };
  };
  if (order.state !== "COMPLETED" || !order.merchant_order_ext_ref || !order.order_amount) return null;
  return {
    bookingId: order.merchant_order_ext_ref,
    payment: {
      provider: "revolut",
      reference: orderId,
      amountCents: order.order_amount.value,
      currency: order.order_amount.currency,
    },
  };
}

export async function cancelRevolutOrder(orderId: string) {
  const res = await fetch(`${REVOLUT_API_BASE}/orders/${encodeURIComponent(orderId)}/cancel`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.REVOLUT_API_KEY}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Revolut cancel order failed: ${res.status}`);
}
