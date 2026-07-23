"use client";
import { useState } from "react";
import { toISODate, startOfMonth, daysInMonth, isBeforeToday, isDateBlocked, hasBlockedNightBetween, type DateRange } from "@/lib/date-utils";

type Props = {
  unavailable: DateRange[];
  checkIn: string | null;
  checkOut: string | null;
  onChange: (checkIn: string | null, checkOut: string | null) => void;
  labels: { available: string; booked: string; selected: string; legend: string };
};

const WEEKDAY_LABELS = ["L", "M", "M", "J", "V", "S", "D"];

export default function Calendar({ unavailable, checkIn, checkOut, onChange, labels }: Props) {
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
      <div className="flex-1 min-w-[260px]">
        <p className="text-center font-serif text-lg mb-4 capitalize">
          {first.toLocaleDateString("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" })}
        </p>
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-ink/40 mb-2">
          {WEEKDAY_LABELS.map((w, i) => (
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
                disabled={disabled}
                onClick={() => handleClick(dateStr)}
                className={`aspect-square rounded-full text-sm flex items-center justify-center transition-colors
                  ${disabled ? "text-ink/20 line-through cursor-not-allowed" : "hover:bg-sand-dark cursor-pointer"}
                  ${isCheckIn || isCheckOut ? "bg-terracotta text-white hover:bg-terracotta" : ""}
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
        <button type="button" onClick={goPrev} className="w-9 h-9 rounded-full border border-black/10 hover:bg-sand-dark">
          ←
        </button>
        <button type="button" onClick={goNext} className="w-9 h-9 rounded-full border border-black/10 hover:bg-sand-dark">
          →
        </button>
      </div>
      <div className="flex flex-col md:flex-row gap-10">
        {renderMonth(viewYear, viewMonth)}
        <div className="hidden md:block">{renderMonth(nextYear, nextMonth)}</div>
      </div>
      <div className="flex items-center gap-6 mt-6 text-xs text-ink/60">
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
