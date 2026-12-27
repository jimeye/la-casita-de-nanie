import type { BlockedRange, Booking, Listing } from "./data-types";
import { addDays, hasBlockedNightBetween, toISODate, type DateRange } from "./date-utils";

export type Occupancy = {
  bookings: Pick<Booking, "id" | "listingId" | "checkIn" | "checkOut" | "status" | "holdExpiresAt">[];
  blocked: BlockedRange[];
  listings: Pick<Listing, "id" | "type">[];
};

const nextDay = (d: string) => toISODate(addDays(new Date(`${d}T00:00:00Z`), 1));

/** Une réservation confirmée occupe ses dates ; une réservation en attente, seulement le temps du paiement. */
export function holdsDates(b: Pick<Booking, "status" | "holdExpiresAt">, now = new Date()) {
  if (b.status === "confirmed") return true;
  return b.status === "pending" && Boolean(b.holdExpiresAt && b.holdExpiresAt > now.toISOString());
}

/**
 * Règles :
 * - la maison entière est bloquée par toute réservation ou tout blocage, et bloque toutes les chambres ;
 * - entre chambres, il reste toujours au moins une chambre libre pour la propriétaire : quand toutes
 *   les AUTRES chambres sont occupées une nuit, la dernière n'est plus proposée cette nuit-là.
 */
export function unavailableRanges(listingId: string, data: Occupancy, now = new Date()): DateRange[] {
  const isWhole = (id: string) => data.listings.find((l) => l.id === id)?.type === "whole-house";
  const stays = [
    ...data.bookings
      .filter((b) => holdsDates(b, now))
      .map((b) => ({ listingId: isWhole(b.listingId) ? undefined : b.listingId, start: b.checkIn, end: b.checkOut })),
    ...data.blocked.map((r) => ({ listingId: r.listingId, start: r.start, end: r.end })),
  ];
  const toRange = ({ start, end }: DateRange) => ({ start, end });

  if (isWhole(listingId)) return stays.map(toRange);

  const direct = stays.filter((s) => !s.listingId || s.listingId === listingId).map(toRange);
  const others = new Set(data.listings.filter((l) => l.type === "room" && l.id !== listingId).map((l) => l.id));
  if (others.size === 0) return direct;

  const byNight = new Map<string, Set<string>>();
  for (const s of stays) {
    if (!s.listingId || !others.has(s.listingId)) continue;
    for (let night = s.start; night < s.end; night = nextDay(night)) {
      byNight.set(night, (byNight.get(night) ?? new Set()).add(s.listingId));
    }
  }
  const lastRoom = [...byNight]
    .filter(([, rooms]) => rooms.size >= others.size)
    .map(([night]) => ({ start: night, end: nextDay(night) }));

  return [...direct, ...lastRoom];
}

export function isAvailable(listingId: string, checkIn: string, checkOut: string, data: Occupancy, now = new Date()) {
  return !hasBlockedNightBetween(checkIn, checkOut, unavailableRanges(listingId, data, now));
}
