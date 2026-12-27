import "server-only";
import { NextResponse } from "next/server";
import { getPayableBooking } from "./bookings";
import type { Booking } from "./data-types";
import { availableMethods } from "./payment-methods";
import { paymentCreateSchema } from "./validation";

/** Ouvre un paiement chez un prestataire pour une réservation en attente dont les dates sont encore retenues. */
export function paymentRoute(
  provider: "stripe" | "paypal" | "revolut",
  start: (booking: Booking, siteUrl: string) => Promise<Record<string, unknown>>
) {
  return async (req: Request) => {
    const fail = (code: string, status: number) => NextResponse.json({ ok: false, code }, { status });
    const parsed = paymentCreateSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return fail("requiredFields", 400);
    try {
      if (!(await availableMethods())[provider]) return fail("paymentUnavailable", 503);
      const booking = await getPayableBooking(parsed.data.bookingId);
      if (!booking) return fail("unavailable", 409);
      return NextResponse.json({ ok: true, ...(await start(booking, new URL(req.url).origin)) });
    } catch (error) {
      console.error(`[${provider}]`, error);
      return fail("paymentUnavailable", 502);
    }
  };
}
