import { NextResponse } from "next/server";
import { markBookingPaid } from "@/lib/bookings";
import { getRevolutPayment } from "@/lib/payments/revolut";

/** Le webhook ne sert que de signal : l'état réel de la commande est relu chez Revolut. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { event?: string; order_id?: string } | null;
  if (body?.event !== "ORDER_COMPLETED" || !body.order_id) return NextResponse.json({ ok: true });
  try {
    const paid = await getRevolutPayment(body.order_id);
    if (paid) await markBookingPaid(paid.bookingId, paid.payment);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[revolut]", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
