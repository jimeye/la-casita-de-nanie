import "server-only";
import { getBookings, getBlockedRanges } from "./data";
import type { BlockedRange, Booking } from "./data-types";

export const WHOLE_HOUSE_ID = "whole-house";

export type DateRange = { start: string; end: string };

function toDate(d: string) {
  return new Date(d + "T00:00:00Z");
}

export function rangesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string) {
  // Check-out day can equal another booking's check-in day (turnover day).
  return toDate(aStart) < toDate(bEnd) && toDate(bStart) < toDate(aEnd);
}

/**
 * Une réservation "maison entière" bloque toutes les chambres (et réciproquement,
 * toute chambre réservée bloque l'option maison entière : le propriétaire ne peut
 * pas quitter les lieux si un voyageur occupe déjà une chambre).
 */
export async function getUnavailableRangesForListing(listingId: string): Promise<DateRange[]> {
  const [bookings, blocked] = await Promise.all([getBookings(), getBlockedRanges()]);

  const isWholeHouse = listingId === WHOLE_HOUSE_ID;

  const relevantBookings: Booking[] = bookings.filter((b) => {
    if (b.status === "cancelled") return false;
    if (isWholeHouse) return true; // toute réservation, quelle que soit la chambre, bloque la maison entière
    return b.listingId === listingId || b.listingId === WHOLE_HOUSE_ID;
  });

  const relevantBlocked: BlockedRange[] = blocked.filter((r) => {
    if (isWholeHouse) return true; // tout blocage manuel, global ou sur une chambre, bloque la maison entière
    return !r.listingId || r.listingId === listingId;
  });

  return [
    ...relevantBookings.map((b) => ({ start: b.checkIn, end: b.checkOut })),
    ...relevantBlocked.map((r) => ({ start: r.start, end: r.end })),
  ];
}

export async function isListingRangeAvailable(listingId: string, checkIn: string, checkOut: string) {
  const unavailable = await getUnavailableRangesForListing(listingId);
  return !unavailable.some((r) => rangesOverlap(checkIn, checkOut, r.start, r.end));
}
