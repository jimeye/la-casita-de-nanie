import { NextResponse } from "next/server";
import { getVilla } from "@/lib/data";

export async function GET() {
  const villa = await getVilla();
  return NextResponse.json(villa);
}
