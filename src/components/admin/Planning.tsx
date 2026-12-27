"use client";
import { useEffect, useRef, useState } from "react";
import { holdsDates } from "@/lib/availability";
import type { BlockedRange, Booking, Listing } from "@/lib/data-types";
import { daysInMonth, nightsBetween, toISODate } from "@/lib/date-utils";
import { secondary } from "./ui";

type Bar = { key: string; start: string; end: string; label: string; title: string; className: string; booking?: Booking };

/** Un mois, une ligne par hébergement. Chaque barre va de l'arrivée (incluse) au départ (exclu). */
export default function Planning({
  bookings,
  blocked,
  listings,
  onSelect,
}: {
  bookings: Booking[];
  blocked: BlockedRange[];
  listings: Listing[];
  onSelect: (b: Booking) => void;
}) {
  const today = toISODate(new Date());
  const [month, setMonth] = useState(today.slice(0, 7));
  const scroller = useRef<HTMLDivElement>(null);
  // Sur petit écran, le planning s'ouvre sur le jour courant
  useEffect(() => {
    const day = scroller.current?.querySelector<HTMLElement>("[data-today]");
    if (scroller.current) scroller.current.scrollLeft = day ? day.offsetLeft - 160 : 0;
  }, [month]);
  const [year, m] = month.split("-").map(Number);
  const count = daysInMonth(year, m - 1);
  const first = `${month}-01`;
  const last = toISODate(new Date(Date.UTC(year, m, 1)));
  const shift = (n: number) => setMonth(toISODate(new Date(Date.UTC(year, m - 1 + n, 1))).slice(0, 7));

  const barsFor = (listing: Listing): Bar[] => [
    ...bookings
      .filter((b) => b.listingId === listing.id && holdsDates(b))
      .map((b) => ({
        key: b.id,
        start: b.checkIn,
        end: b.checkOut,
        label: b.customerName,
        title: `${b.customerName}, du ${b.checkIn} au ${b.checkOut}`,
        className: b.status === "confirmed" ? "bg-black text-white" : "border border-dashed border-black bg-sand",
        booking: b,
      })),
    ...blocked
      .filter((r) => (r.listingId ? r.listingId === listing.id : true))
      .map((r) => ({
        key: r.id,
        start: r.start,
        end: r.end,
        label: r.reason || "Bloqué",
        title: `${r.reason || "Bloqué"}, du ${r.start} au ${r.end}`,
        className: "bg-sand-dark",
      })),
  ];

  const columns = { gridTemplateColumns: `minmax(7.5rem, 10rem) repeat(${count}, minmax(1.75rem, 1fr))` };
  const name = new Date(Date.UTC(year, m - 1, 1)).toLocaleDateString("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-sans text-lg font-semibold first-letter:uppercase" aria-live="polite">{name}</h2>
        <div className="flex gap-1.5 text-sm max-sm:[&>button]:px-3.5">
          <button type="button" className={secondary} onClick={() => shift(-1)}>Précédent</button>
          <button type="button" className={secondary} onClick={() => setMonth(today.slice(0, 7))}>Aujourd’hui</button>
          <button type="button" className={secondary} onClick={() => shift(1)}>Suivant</button>
        </div>
      </div>
      <div ref={scroller} className="relative overflow-x-auto pb-2" tabIndex={0} role="region" aria-label={`Planning, ${name}`}>
        <div className="min-w-[62rem] text-xs">
          <div className="grid" style={columns}>
            <span className="sticky left-0 z-10 bg-white" />
            {Array.from({ length: count }, (_, i) => {
              const iso = `${month}-${String(i + 1).padStart(2, "0")}`;
              return (
                <span key={iso} data-today={iso === today || undefined} className="pb-2 text-center">
                  <span className={`inline-grid size-6 place-items-center rounded-full ${iso === today ? "bg-black text-white" : ""}`}>
                    {i + 1}
                  </span>
                </span>
              );
            })}
          </div>
          {listings.map((l) => (
            <div key={l.id} className="grid min-h-11 items-center border-t border-ink/15" style={columns}>
              <span className="sticky left-0 z-10 row-start-1 self-stretch bg-white py-3 pr-2 text-sm">{l.name.fr}</span>
              {barsFor(l)
                .filter((b) => b.start < last && b.end > first)
                .map((b) => {
                  const from = b.start < first ? 0 : nightsBetween(first, b.start);
                  const to = b.end > last ? count : nightsBetween(first, b.end);
                  const style = { gridColumn: `${from + 2} / ${to + 2}`, gridRow: 1 };
                  const cls = `mx-0.5 truncate rounded-full px-2.5 py-1.5 text-left ${b.className}`;
                  return b.booking ? (
                    <button key={b.key} type="button" title={b.title} style={style} className={cls} onClick={() => onSelect(b.booking!)}>
                      {b.label}
                    </button>
                  ) : (
                    <span key={b.key} title={b.title} style={style} className={cls}>{b.label}</span>
                  );
                })}
            </div>
          ))}
        </div>
      </div>
      <p className="mt-3 text-sm text-stone">Noir : confirmée. Pointillés : paiement en cours. Beige : dates bloquées.</p>
    </div>
  );
}
