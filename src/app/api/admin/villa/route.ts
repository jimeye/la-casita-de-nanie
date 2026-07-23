import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getVilla, setVilla } from "@/lib/data";

export async function GET() {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const villa = await getVilla();
  return NextResponse.json(villa);
}

export async function PUT(req: Request) {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const villa = await setVilla(body);
    return NextResponse.json({ ok: true, villa });
  } catch (error) {
    console.error("Update villa error:", error);
    return NextResponse.json({ ok: false, error: "Erreur serveur" }, { status: 500 });
  }
}
