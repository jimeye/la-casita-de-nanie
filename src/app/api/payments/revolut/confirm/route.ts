import { NextResponse } from "next/server";
import { getRevolutOrder } from "@/lib/payments/revolut";
import { markBookingPaid } from "@/lib/booking-confirm";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const orderId = typeof body?.orderId === "string" ? body.orderId : null;
    const bookingId = typeof body?.bookingId === "string" ? body.bookingId : null;
    if (!orderId || !bookingId) {
      return NextResponse.json({ ok: false, error: "Paramètres manquants" }, { status: 400 });
    }

    const order = await getRevolutOrder(orderId);
    if (order.state === "COMPLETED") {
      await markBookingPaid(bookingId, "revolut", orderId);
      return NextResponse.json({ ok: true, paid: true });
    }
    return NextResponse.json({ ok: true, paid: false });
  } catch (error) {
    console.error("Revolut confirm error:", error);
    return NextResponse.json({ ok: false, error: "Erreur Revolut" }, { status: 500 });
  }
}
