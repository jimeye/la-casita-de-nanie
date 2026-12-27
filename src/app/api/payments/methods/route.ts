import { NextResponse } from "next/server";
import { availableMethods } from "@/lib/payment-methods";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await availableMethods());
}
