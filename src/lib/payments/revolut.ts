import "server-only";
import type { Booking } from "../data-types";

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
      amount: Math.round(booking.depositAmount * 100),
      currency: booking.currency,
      capture_mode: "AUTOMATIC",
      merchant_order_ext_ref: booking.id,
      description: `Acompte réservation La Casita de Nanie (${booking.checkIn} → ${booking.checkOut})`,
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Revolut create order failed: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as { id: string; public_id: string };
  return { orderId: data.id, publicId: data.public_id };
}

export async function getRevolutOrder(orderId: string) {
  const apiKey = process.env.REVOLUT_API_KEY;
  if (!apiKey) throw new Error("REVOLUT_API_KEY not configured");
  const res = await fetch(`${REVOLUT_API_BASE}/orders/${orderId}`, {
    headers: { Authorization: `Bearer ${apiKey}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Revolut get order failed: ${res.status}`);
  return res.json() as Promise<{ id: string; state: string; merchant_order_ext_ref?: string }>;
}
