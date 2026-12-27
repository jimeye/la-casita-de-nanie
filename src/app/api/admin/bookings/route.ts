import { adminRoute } from "@/lib/admin-route";
import { adminUpdateBooking, createBooking } from "@/lib/bookings";
import { getBookings, getListings } from "@/lib/data";
import type { Booking } from "@/lib/data-types";
import { adminBookingActionSchema, adminBookingSchema } from "@/lib/validation";

/** Le nom enregistré est dans la langue du client : l'admin affiche toujours le nom français. */
async function inFrench(bookings: Booking[]) {
  const names = new Map((await getListings()).map((l) => [l.id, l.name.fr]));
  return bookings.map((b) => ({ ...b, listingName: names.get(b.listingId) ?? b.listingName }));
}

export const GET = adminRoute(async () => inFrench(await getBookings()));

export const POST = adminRoute(async (req) => {
  const { depositPaid, adminNote, ...booking } = adminBookingSchema.parse(await req.json());
  return createBooking(booking, { depositPaid, adminNote });
});

export const PATCH = adminRoute(async (req) => {
  const { id, action, note } = adminBookingActionSchema.parse(await req.json());
  const updated = await adminUpdateBooking(id, action, note);
  return updated && (await inFrench([updated]))[0];
});
