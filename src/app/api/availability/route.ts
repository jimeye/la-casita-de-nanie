import { NextResponse } from "next/server";
import { unavailableRanges } from "@/lib/availability";
import { occupancy } from "@/lib/bookings";

export async function GET(req: Request) {
  const listingId = new URL(req.url).searchParams.get("listingId");
  if (!listingId) return NextResponse.json({ error: "listingId requis" }, { status: 400 });
  return NextResponse.json(unavailableRanges(listingId, await occupancy()));
}
