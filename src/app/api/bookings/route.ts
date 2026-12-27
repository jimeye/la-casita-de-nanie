import { NextResponse } from "next/server";
import { BookingError, createBooking } from "@/lib/bookings";
import { getSettings } from "@/lib/data";
import { sendTransferEmails } from "@/lib/email";
import { availableMethods } from "@/lib/payment-methods";
import { createBookingSchema } from "@/lib/validation";

const fail = (code: string, status: number) => NextResponse.json({ ok: false, code }, { status });

export async function POST(req: Request) {
  const parsed = createBookingSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail("requiredFields", 400);
  const { website, provider, ...input } = parsed.data;
  if (website) return fail("requiredFields", 400);

  try {
    // Sans moyen de paiement, retenir des dates n'aurait pas de sens
    if (!(await availableMethods())[provider]) return fail("paymentUnavailable", 503);
    const byTransfer = provider === "transfer";
    const booking = await createBooking(input, undefined, byTransfer);
    const { bank } = await getSettings();
    if (byTransfer && bank) await sendTransferEmails(booking, bank);
    return NextResponse.json({ ok: true, bookingId: booking.id });
  } catch (error) {
    if (error instanceof BookingError) return fail(error.code, 409);
    console.error("Create booking error:", error);
    return fail("serverError", 500);
  }
}
