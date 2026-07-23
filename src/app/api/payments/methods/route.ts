import { NextResponse } from "next/server";
import { getSettings } from "@/lib/data";
import { isStripeEnabled } from "@/lib/payments/stripe";
import { isPaypalEnabled } from "@/lib/payments/paypal";
import { isRevolutEnabled } from "@/lib/payments/revolut";

export async function GET() {
  const settings = await getSettings();
  return NextResponse.json({
    stripe: isStripeEnabled() && settings.stripeEnabled,
    paypal: isPaypalEnabled() && settings.paypalEnabled,
    revolut: isRevolutEnabled() && settings.revolutEnabled,
  });
}
