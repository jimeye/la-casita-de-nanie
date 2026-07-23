import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getBookings, updateBooking } from "@/lib/data";

export async function GET() {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const bookings = await getBookings();
  return NextResponse.json(bookings.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
}

export async function PATCH(req: Request) {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const { id, ...patch } = body;
    if (!id) {
      return NextResponse.json({ ok: false, error: "id requis" }, { status: 400 });
    }
    const booking = await updateBooking(id, patch);
    if (!booking) {
      return NextResponse.json({ ok: false, error: "Réservation introuvable" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, booking });
  } catch (error) {
    console.error("Update booking error:", error);
    return NextResponse.json({ ok: false, error: "Erreur serveur" }, { status: 500 });
  }
}
