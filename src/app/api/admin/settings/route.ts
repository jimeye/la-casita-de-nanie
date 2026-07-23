import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getSettings, setSettings } from "@/lib/data";
import { isStripeEnabled } from "@/lib/payments/stripe";
import { isPaypalEnabled } from "@/lib/payments/paypal";
import { isRevolutEnabled } from "@/lib/payments/revolut";

export async function GET() {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const settings = await getSettings();
  return NextResponse.json({
    ...settings,
    stripeConfigured: isStripeEnabled(),
    paypalConfigured: isPaypalEnabled(),
    revolutConfigured: isRevolutEnabled(),
  });
}

export async function PUT(req: Request) {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const settings = await setSettings(body);
    return NextResponse.json({ ok: true, settings });
  } catch (error) {
    console.error("Update settings error:", error);
    return NextResponse.json({ ok: false, error: "Erreur serveur" }, { status: 500 });
  }
}
