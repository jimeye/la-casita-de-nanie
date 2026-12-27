import "server-only";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { verifySession } from "./auth";
import { BookingError, type BookingErrorCode } from "./bookings";
import { DatabaseMissingError } from "./db";

const messages: Record<BookingErrorCode, string> = {
  invalidDates: "Dates invalides",
  notFound: "Élément introuvable",
  minNights: "Séjour trop court",
  capacity: "Trop de voyageurs pour ce séjour",
  unavailable: "Ces dates ne sont pas libres",
  tooMany: "Trop de réservations en attente",
};

/** Route réservée à l'admin : session obligatoire, erreurs renvoyées en français. */
export function adminRoute(handler: (req: Request) => Promise<unknown>) {
  return async (req: Request) => {
    if (!(await verifySession())) {
      return NextResponse.json({ ok: false, error: "Session expirée, reconnectez-vous" }, { status: 401 });
    }
    try {
      return NextResponse.json({ ok: true, data: await handler(req) });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return NextResponse.json({ ok: false, error: error.issues[0]?.message ?? "Données invalides" }, { status: 400 });
      }
      if (error instanceof BookingError) {
        return NextResponse.json({ ok: false, error: messages[error.code] }, { status: 409 });
      }
      if (error instanceof DatabaseMissingError) {
        return NextResponse.json({ ok: false, error: "Base de données non connectée : rien n'a été enregistré" }, { status: 503 });
      }
      console.error("[admin]", error);
      return NextResponse.json({ ok: false, error: "Erreur serveur" }, { status: 500 });
    }
  };
}

/** Le site public est mis en cache : on le régénère après chaque modification de contenu. */
export function refreshSite() {
  revalidatePath("/", "layout");
}
