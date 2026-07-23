import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getListings, setListings } from "@/lib/data";

export async function GET() {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const listings = await getListings();
  return NextResponse.json(listings.sort((a, b) => a.order - b.order));
}

export async function PUT(req: Request) {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const listings = await setListings(body);
    return NextResponse.json({ ok: true, listings });
  } catch (error) {
    console.error("Update listings error:", error);
    return NextResponse.json({ ok: false, error: "Erreur serveur" }, { status: 500 });
  }
}
