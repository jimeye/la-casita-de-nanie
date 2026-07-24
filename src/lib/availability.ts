import "server-only";
import { getBookings, getBlockedRanges, getListings } from "./data";
import { addDays, toISODate } from "./date-utils";

export const WHOLE_HOUSE_ID = "whole-house";

export type DateRange = { start: string; end: string };

function toDate(d: string) {
  return new Date(d + "T00:00:00Z");
}

function nextDay(d: string) {
  return toISODate(addDays(new Date(d + "T00:00:00Z"), 1));
}

export function rangesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string) {
  // Check-out day can equal another booking's check-in day (turnover day).
  return toDate(aStart) < toDate(bEnd) && toDate(bStart) < toDate(aEnd);
}

/**
 * Règles de disponibilité :
 * - Une réservation "maison entière" bloque toutes les chambres, et réciproquement toute
 *   chambre déjà réservée bloque l'option maison entière (le propriétaire ne peut pas
 *   quitter les lieux si un voyageur occupe déjà une chambre).
 * - Entre chambres : le propriétaire doit toujours garder au moins une chambre libre pour
 *   dormir. Si toutes les AUTRES chambres sont déjà occupées une nuit donnée, la chambre
 *   restante n'est plus proposée à la réservation pour cette nuit-là.
 */
export async function getUnavailableRangesForListing(listingId: string): Promise<DateRange[]> {
  const [bookings, blocked, listings] = await Promise.all([getBookings(), getBlockedRanges(), getListings()]);

  const isWholeHouse = listingId === WHOLE_HOUSE_ID;

  if (isWholeHouse) {
    // Toute réservation ou blocage manuel, quelle que soit la chambre, bloque la maison entière.
    const relevantBookings = bookings.filter((b) => b.status !== "cancelled");
    return [
      ...relevantBookings.map((b) => ({ start: b.checkIn, end: b.checkOut })),
      ...blocked.map((r) => ({ start: r.start, end: r.end })),
    ];
  }

  const ownBookings = bookings.filter(
    (b) => b.status !== "cancelled" && (b.listingId === listingId || b.listingId === WHOLE_HOUSE_ID)
  );
  const ownBlocked = blocked.filter((r) => !r.listingId || r.listingId === listingId);

  const directRanges: DateRange[] = [
    ...ownBookings.map((b) => ({ start: b.checkIn, end: b.checkOut })),
    ...ownBlocked.map((r) => ({ start: r.start, end: r.end })),
  ];

  const otherRoomIds = listings
    .filter((l) => l.type === "room" && l.id !== listingId)
    .map((l) => l.id);

  if (otherRoomIds.length === 0) {
    return directRanges;
  }

  // Compte, nuit par nuit, combien des AUTRES chambres sont occupées (réservées ou bloquées).
  const occupiedRoomsByNight = new Map<string, Set<string>>();
  function markOccupied(roomId: string, start: string, end: string) {
    let night = start;
    while (night < end) {
      if (!occupiedRoomsByNight.has(night)) occupiedRoomsByNight.set(night, new Set());
      occupiedRoomsByNight.get(night)!.add(roomId);
      night = nextDay(night);
    }
  }

  for (const b of bookings) {
    if (b.status === "cancelled") continue;
    if (otherRoomIds.includes(b.listingId)) markOccupied(b.listingId, b.checkIn, b.checkOut);
  }
  for (const r of blocked) {
    if (r.listingId && otherRoomIds.includes(r.listingId)) markOccupied(r.listingId, r.start, r.end);
  }

  const derivedRanges: DateRange[] = [];
  for (const [night, occupiedRooms] of occupiedRoomsByNight) {
    if (occupiedRooms.size >= otherRoomIds.length) {
      derivedRanges.push({ start: night, end: nextDay(night) });
    }
  }

  return [...directRanges, ...derivedRanges];
}

export async function isListingRangeAvailable(listingId: string, checkIn: string, checkOut: string) {
  const unavailable = await getUnavailableRangesForListing(listingId);
  return !unavailable.some((r) => rangesOverlap(checkIn, checkOut, r.start, r.end));
}
