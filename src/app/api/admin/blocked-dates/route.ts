import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { requireAuth } from "@/lib/auth";
import { getBlockedRanges, setBlockedRanges } from "@/lib/data";

export async function GET() {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const ranges = await getBlockedRanges();
  return NextResponse.json(ranges);
}

export async function POST(req: Request) {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const ranges = await getBlockedRanges();
    const newRange = {
      id: randomUUID(),
      start: body.start,
      end: body.end,
      reason: body.reason,
      listingId: body.listingId || undefined,
    };
    const updated = [...ranges, newRange];
    await setBlockedRanges(updated);
    return NextResponse.json({ ok: true, ranges: updated });
  } catch (error) {
    console.error("Add blocked range error:", error);
    return NextResponse.json({ ok: false, error: "Erreur serveur" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    const ranges = await getBlockedRanges();
    const updated = ranges.filter((r) => r.id !== id);
    await setBlockedRanges(updated);
    return NextResponse.json({ ok: true, ranges: updated });
  } catch (error) {
    console.error("Delete blocked range error:", error);
    return NextResponse.json({ ok: false, error: "Erreur serveur" }, { status: 500 });
  }
}
