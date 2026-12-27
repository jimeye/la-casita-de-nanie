import "server-only";
import type { Booking } from "../data-types";
import type { Payment } from "../bookings";

const PAYPAL_BASE =
  process.env.PAYPAL_MODE === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";

export function isPaypalEnabled() {
  return Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);
}

async function getAccessToken() {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_CLIENT_SECRET;
  if (!clientId || !secret) throw new Error("PayPal credentials not configured");

  const res = await fetch(`${PAYPAL_BASE}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`PayPal auth failed: ${res.status}`);
  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

export async function createPaypalOrder(booking: Booking, siteUrl: string) {
  const accessToken = await getAccessToken();
  const res = await fetch(`${PAYPAL_BASE}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          reference_id: booking.id,
          description: `Acompte - ${booking.listingName} (${booking.checkIn} → ${booking.checkOut})`,
          amount: {
            currency_code: booking.currency,
            value: booking.depositAmount.toFixed(2),
          },
        },
      ],
      application_context: {
        brand_name: "La Casita de Nanie",
        user_action: "PAY_NOW",
        return_url: `${siteUrl}/api/payments/paypal/return?booking=${booking.id}&locale=${booking.locale}`,
        cancel_url: `${siteUrl}/${booking.locale}/booking/cancel?booking=${booking.id}`,
      },
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`PayPal create order failed: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as { id: string; links: { rel: string; href: string }[] };
  const approveLink = data.links.find((l) => l.rel === "approve")?.href;
  return { orderId: data.id, approveUrl: approveLink };
}

export async function capturePaypalOrder(orderId: string): Promise<{ bookingId: string; payment: Payment } | null> {
  const accessToken = await getAccessToken();
  const res = await fetch(`${PAYPAL_BASE}/v2/checkout/orders/${orderId}/capture`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`PayPal capture failed: ${res.status} ${await res.text()}`);
  const order = (await res.json()) as {
    status: string;
    purchase_units: {
      reference_id: string;
      payments?: { captures?: { status: string; amount: { value: string; currency_code: string } }[] };
    }[];
  };
  const unit = order.purchase_units[0];
  const capture = unit?.payments?.captures?.[0];
  if (order.status !== "COMPLETED" || capture?.status !== "COMPLETED") return null;
  return {
    bookingId: unit.reference_id,
    payment: {
      provider: "paypal",
      reference: orderId,
      amountCents: Math.round(Number(capture.amount.value) * 100),
      currency: capture.amount.currency_code,
    },
  };
}
