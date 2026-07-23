import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getGallery, setGallery } from "@/lib/data";

export async function GET() {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const gallery = await getGallery();
  return NextResponse.json(gallery.sort((a, b) => a.order - b.order));
}

export async function PUT(req: Request) {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const gallery = await setGallery(body);
    return NextResponse.json({ ok: true, gallery });
  } catch (error) {
    console.error("Update gallery error:", error);
    return NextResponse.json({ ok: false, error: "Erreur serveur" }, { status: 500 });
  }
}
