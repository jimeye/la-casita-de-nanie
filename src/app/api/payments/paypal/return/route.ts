import { NextResponse } from "next/server";
import { getPayableBooking, markBookingPaid } from "@/lib/bookings";
import { getBooking } from "@/lib/data";
import { isLocale } from "@/lib/i18n/locales";
import { capturePaypalOrder } from "@/lib/payments/paypal";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const orderId = url.searchParams.get("token");
  const bookingId = url.searchParams.get("booking") ?? "";
  const localeParam = url.searchParams.get("locale") ?? "";
  const locale = isLocale(localeParam) ? localeParam : "fr";
  const go = (page: "success" | "cancel") =>
    NextResponse.redirect(`${url.origin}/${locale}/booking/${page}?booking=${encodeURIComponent(bookingId)}`);

  try {
    // Page rechargée après un paiement réussi
    if ((await getBooking(bookingId))?.paymentStatus === "paid") return go("success");

    // Rien n'est encaissé si les dates ne sont plus retenues ou si la commande est celle d'un autre séjour
    const booking = await getPayableBooking(bookingId);
    if (!booking || !orderId || booking.paymentReference !== orderId) return go("cancel");

    const captured = await capturePaypalOrder(orderId);
    if (captured?.bookingId !== bookingId) return go("cancel");
    await markBookingPaid(bookingId, captured.payment);
    return go("success");
  } catch (error) {
    console.error("[paypal]", error);
    return go("cancel");
  }
}
