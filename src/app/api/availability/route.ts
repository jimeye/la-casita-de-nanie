import { NextResponse } from "next/server";
import { getUnavailableRanges } from "@/lib/availability";

export async function GET() {
  const ranges = await getUnavailableRanges();
  return NextResponse.json(ranges);
}
