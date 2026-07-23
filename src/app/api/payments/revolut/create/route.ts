import { NextResponse } from "next/server";
import { getBookings, updateBooking } from "@/lib/data";
import { createRevolutOrder, isRevolutEnabled, getRevolutMode } from "@/lib/payments/revolut";
import { paymentCreateSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    if (!isRevolutEnabled()) {
      return NextResponse.json({ ok: false, error: "Revolut non configuré" }, { status: 503 });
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

    const { orderId, publicId } = await createRevolutOrder(booking);
    await updateBooking(booking.id, { paymentProvider: "revolut", paymentReference: orderId });
    return NextResponse.json({ ok: true, publicId, orderId, mode: getRevolutMode() });
  } catch (error) {
    console.error("Revolut create order error:", error);
    return NextResponse.json({ ok: false, error: "Erreur Revolut" }, { status: 500 });
  }
}
