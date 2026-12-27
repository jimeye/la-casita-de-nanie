"use client";
import { useState } from "react";
import type { Locale } from "@/lib/i18n/locales";
import { toISODate, startOfMonth, daysInMonth, isBeforeToday, isDateBlocked, hasBlockedNightBetween, type DateRange } from "@/lib/date-utils";

type Props = {
  locale: Locale;
  unavailable: DateRange[];
  checkIn: string | null;
  checkOut: string | null;
  onChange: (checkIn: string | null, checkOut: string | null) => void;
  labels: { available: string; booked: string; selected: string; legend: string; previous: string; next: string };
};

const WEEKDAY_LABELS: Record<Locale, string[]> = {
  fr: ["L", "M", "M", "J", "V", "S", "D"],
  en: ["M", "T", "W", "T", "F", "S", "S"],
  es: ["L", "M", "X", "J", "V", "S", "D"],
};

export default function Calendar({ locale, unavailable, checkIn, checkOut, onChange, labels }: Props) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getUTCFullYear());
  const [viewMonth, setViewMonth] = useState(today.getUTCMonth());

  function goPrev() {
    const m = viewMonth === 0 ? 11 : viewMonth - 1;
    const y = viewMonth === 0 ? viewYear - 1 : viewYear;
    setViewMonth(m);
    setViewYear(y);
  }
  function goNext() {
    const m = viewMonth === 11 ? 0 : viewMonth + 1;
    const y = viewMonth === 11 ? viewYear + 1 : viewYear;
    setViewMonth(m);
    setViewYear(y);
  }

  function handleClick(dateStr: string) {
    if (isBeforeToday(dateStr) || isDateBlocked(dateStr, unavailable)) return;

    if (!checkIn || (checkIn && checkOut)) {
      onChange(dateStr, null);
      return;
    }

    if (dateStr <= checkIn) {
      onChange(dateStr, null);
      return;
    }

    if (hasBlockedNightBetween(checkIn, dateStr, unavailable)) {
      onChange(dateStr, null);
      return;
    }

    onChange(checkIn, dateStr);
  }

  function renderMonth(year: number, month: number) {
    const first = startOfMonth(year, month);
    const startWeekday = (first.getUTCDay() + 6) % 7; // Monday = 0
    const total = daysInMonth(year, month);
    const cells: (string | null)[] = Array(startWeekday).fill(null);
    for (let d = 1; d <= total; d++) {
      cells.push(toISODate(new Date(Date.UTC(year, month, d))));
    }

    return (
      <div className="flex-1 min-w-[220px]">
        <p className="text-center font-serif text-2xl mb-4 capitalize">
          {first.toLocaleDateString(locale, { month: "long", year: "numeric", timeZone: "UTC" })}
        </p>
        <div className="grid grid-cols-7 gap-1 text-center text-sm text-stone mb-2">
          {WEEKDAY_LABELS[locale].map((w, i) => (
            <div key={i}>{w}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((dateStr, i) => {
            if (!dateStr) return <div key={i} />;
            const past = isBeforeToday(dateStr);
            const blocked = isDateBlocked(dateStr, unavailable);
            const isCheckIn = dateStr === checkIn;
            const isCheckOut = dateStr === checkOut;
            const inRange = checkIn && checkOut && dateStr > checkIn && dateStr < checkOut;
            const disabled = past || blocked;

            return (
              <button
                key={i}
                type="button"
                aria-label={new Date(`${dateStr}T00:00:00Z`).toLocaleDateString(locale, { dateStyle: "long", timeZone: "UTC" })}
                aria-pressed={isCheckIn || isCheckOut}
                disabled={disabled}
                onClick={() => handleClick(dateStr)}
                className={`aspect-square rounded-full text-sm flex items-center justify-center transition-colors
                  ${disabled ? "text-ink/45 line-through cursor-not-allowed" : "hover:bg-sand-dark cursor-pointer"}
                  ${isCheckIn || isCheckOut ? "bg-terracotta text-white hover:bg-graphite" : ""}
                  ${inRange ? "bg-terracotta/15" : ""}
                `}
              >
                {Number(dateStr.slice(-2))}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const nextMonth = viewMonth === 11 ? 0 : viewMonth + 1;
  const nextYear = viewMonth === 11 ? viewYear + 1 : viewYear;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <button type="button" aria-label={labels.previous} onClick={goPrev} className="size-11 rounded-full border border-ink/45 hover:bg-sand-dark">
          ←
        </button>
        <button type="button" aria-label={labels.next} onClick={goNext} className="size-11 rounded-full border border-ink/45 hover:bg-sand-dark">
          →
        </button>
      </div>
      <div className="flex flex-col sm:flex-row gap-8">
        {renderMonth(viewYear, viewMonth)}
        <div className="hidden sm:block lg:hidden xl:block">{renderMonth(nextYear, nextMonth)}</div>
      </div>
      <div className="flex items-center gap-6 mt-6 text-sm">
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-terracotta inline-block" /> {labels.selected}
        </span>
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full border border-ink/20 line-through inline-block" /> {labels.booked}
        </span>
      </div>
    </div>
  );
}
