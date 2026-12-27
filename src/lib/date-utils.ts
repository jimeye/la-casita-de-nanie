export function toISODate(d: Date) {
  return d.toISOString().slice(0, 10);
}

export function addDays(d: Date, days: number) {
  const copy = new Date(d);
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy;
}

export function startOfMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 1));
}

export function daysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

export function isBeforeToday(dateStr: string) {
  const today = toISODate(new Date());
  return dateStr < today;
}

export type DateRange = { start: string; end: string };

export function isDateBlocked(dateStr: string, ranges: DateRange[]) {
  return ranges.some((r) => dateStr >= r.start && dateStr < r.end);
}

export function hasBlockedNightBetween(checkIn: string, checkOut: string, ranges: DateRange[]) {
  let d = checkIn;
  while (d < checkOut) {
    if (isDateBlocked(d, ranges)) return true;
    d = toISODate(addDays(new Date(d + "T00:00:00Z"), 1));
  }
  return false;
}

export function nightsBetween(checkIn: string, checkOut: string) {
  const start = new Date(checkIn + "T00:00:00Z").getTime();
  const end = new Date(checkOut + "T00:00:00Z").getTime();
  return Math.round((end - start) / (1000 * 60 * 60 * 24));
}

/** Refuse les dates bien formées mais inexistantes (31 février…). */
export function isRealDate(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && toISODate(d) === iso;
}
