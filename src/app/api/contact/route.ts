import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/validation";
import { sendContactEmail } from "@/lib/email";

export async function POST(req: Request) {
  const parsed = contactSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid data" }, { status: 400 });

  // Champ piège rempli : robot, on répond OK sans rien envoyer
  if (parsed.data.website) return NextResponse.json({ ok: true });

  const { success } = await sendContactEmail(parsed.data);
  return NextResponse.json({ ok: success }, { status: success ? 200 : 503 });
}
