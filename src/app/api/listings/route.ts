import { NextResponse } from "next/server";
import { getListings } from "@/lib/data";

export async function GET() {
  const listings = await getListings();
  return NextResponse.json(listings.sort((a, b) => a.order - b.order));
}
