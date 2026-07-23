import { NextResponse } from "next/server";
import { getGallery } from "@/lib/data";

export async function GET() {
  const gallery = await getGallery();
  return NextResponse.json(gallery.sort((a, b) => a.order - b.order));
}
