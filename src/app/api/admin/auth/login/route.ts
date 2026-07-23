import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { z } from "zod";

const loginSchema = z.object({
  token: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validation = loginSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ ok: false, error: "Mot de passe requis" }, { status: 400 });
    }

    const success = await createSession(validation.data.token);
    if (!success) {
      return NextResponse.json({ ok: false, error: "Mot de passe invalide" }, { status: 401 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ ok: false, error: "Erreur serveur" }, { status: 500 });
  }
}
