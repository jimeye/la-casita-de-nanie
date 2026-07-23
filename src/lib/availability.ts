import "server-only";
import { getBookings, getBlockedRanges } from "./data";

export type DateRange = { start: string; end: string };

function toDate(d: string) {
  return new Date(d + "T00:00:00Z");
}

export function rangesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string) {
  // Check-out day can equal another booking's check-in day (turnover day).
  return toDate(aStart) < toDate(bEnd) && toDate(bStart) < toDate(aEnd);
}

export async function getUnavailableRanges(): Promise<DateRange[]> {
  const [bookings, blocked] = await Promise.all([getBookings(), getBlockedRanges()]);

  const fromBookings = bookings
    .filter((b) => b.status !== "cancelled")
    .map((b) => ({ start: b.checkIn, end: b.checkOut }));

  const fromBlocked = blocked.map((b) => ({ start: b.start, end: b.end }));

  return [...fromBookings, ...fromBlocked];
}

export async function isRangeAvailable(checkIn: string, checkOut: string) {
  const unavailable = await getUnavailableRanges();
  return !unavailable.some((r) => rangesOverlap(checkIn, checkOut, r.start, r.end));
}
