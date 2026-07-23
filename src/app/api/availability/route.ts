import { NextResponse } from "next/server";
import { getUnavailableRangesForListing } from "@/lib/availability";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const listingId = url.searchParams.get("listingId");
  if (!listingId) {
    return NextResponse.json({ error: "listingId requis" }, { status: 400 });
  }
  const ranges = await getUnavailableRangesForListing(listingId);
  return NextResponse.json(ranges);
}
