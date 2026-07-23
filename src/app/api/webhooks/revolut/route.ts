import { NextResponse } from "next/server";
import { markBookingPaid } from "@/lib/booking-confirm";

type RevolutWebhookEvent = {
  event: string;
  order_id?: string;
  merchant_order_ext_ref?: string;
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as RevolutWebhookEvent;
    if (body.event === "ORDER_COMPLETED" && body.merchant_order_ext_ref && body.order_id) {
      await markBookingPaid(body.merchant_order_ext_ref, "revolut", body.order_id);
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Revolut webhook error:", error);
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
