import { NextResponse } from "next/server";
import { capturePaypalOrder } from "@/lib/payments/paypal";
import { markBookingPaid } from "@/lib/booking-confirm";
import { getSiteUrl } from "@/lib/site-url";
import { isLocale } from "@/lib/i18n/locales";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const orderId = url.searchParams.get("token");
  const bookingId = url.searchParams.get("booking");
  const localeParam = url.searchParams.get("locale") || "fr";
  const locale = isLocale(localeParam) ? localeParam : "fr";
  const siteUrl = getSiteUrl();

  if (!orderId || !bookingId) {
    return NextResponse.redirect(`${siteUrl}/${locale}/booking/cancel`);
  }

  try {
    const capture = await capturePaypalOrder(orderId);
    if (capture.status === "COMPLETED") {
      await markBookingPaid(bookingId, "paypal", orderId);
      return NextResponse.redirect(`${siteUrl}/${locale}/booking/success?booking=${bookingId}`);
    }
    return NextResponse.redirect(`${siteUrl}/${locale}/booking/cancel?booking=${bookingId}`);
  } catch (error) {
    console.error("PayPal capture error:", error);
    return NextResponse.redirect(`${siteUrl}/${locale}/booking/cancel?booking=${bookingId}`);
  }
}
