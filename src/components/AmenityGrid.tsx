import type { LocalizedText } from "@/lib/data-types";
import type { Locale } from "@/lib/i18n/locales";

// L'icône est choisie d'après le libellé français, modifiable depuis l'admin
const icons: [RegExp, string][] = [
  [/piscine/i, "M2 17c2 0 2 1.5 4 1.5S8 17 10 17s2 1.5 4 1.5S16 17 18 17s2 1.5 4 1.5M2 21c2 0 2 1.5 4 1.5S8 21 10 21s2 1.5 4 1.5S16 21 18 21s2 1.5 4 1.5M8 14V5a2.5 2.5 0 0 1 5 0M16 14V5a2.5 2.5 0 0 1 5 0M8 9h8"],
  [/wifi|internet/i, "M2 9a15 15 0 0 1 20 0M5.5 13a10 10 0 0 1 13 0M9 16.8a5 5 0 0 1 6 0M12 20.5v.01"],
  [/clim/i, "M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M9 3.5l3 3 3-3M9 20.5l3-3 3 3M3 11l4-1.700-1-4M21 13l-4 1.700 1 4"],
  [/cuisine/i, "M6 2v20M3 2v5a3 3 0 0 0 6 0V2M17 22v-8M17 14c-3 0-4-3-4-6s2-6 4-6 4 3 4 6-1 6-4 6"],
  [/parking/i, "M4 3h16v18H4zM9.500 17V7h3.500a3 3 0 0 1 0 6H9.500"],
  [/terrasse|balcon/i, "M12 2C6 2 2 6 2 10h20c0-4-4-8-10-8zM12 10v12M7 22h10"],
  [/linge/i, "M3 6h14a4 4 0 0 1 4 4v9H7a4 4 0 0 1-4-4zM3 6a4 4 0 0 0 4 4h14M7 10v9"],
  [/plage/i, "M17 4a3 3 0 1 0 .01 0M2 13c3-3 5-3 8 0s5 3 8 0 3-2 4-2M2 18c3-3 5-3 8 0s5 3 8 0 3-2 4-2"],
];
const fallback = "M12 3v18M3 12h18";

// La dernière case s'élargit pour que la grille (2 ou 4 colonnes) reste toujours pleine
const lastSpan = ["", "md:last:col-span-4", "md:last:col-span-3", "md:last:col-span-2"];

export default function AmenityGrid({ amenities, locale }: { amenities: LocalizedText[]; locale: Locale }) {
  const span = `${amenities.length % 2 ? "last:col-span-2" : ""} ${lastSpan[amenities.length % 4]}`;
  return (
    <ul className="grid grid-cols-2 gap-px bg-(--line) md:grid-cols-4">
      {amenities.map((a) => (
        <li
          key={a.fr}
          className={`flex min-h-48 flex-col items-center justify-center gap-6 bg-(--bg) px-3 text-center md:min-h-72 ${span}`}
        >
          <svg viewBox="0 0 24 24" className="size-11" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={icons.find(([re]) => re.test(a.fr))?.[1] ?? fallback} />
          </svg>
          <span className="text-base">{a[locale]}</span>
        </li>
      ))}
    </ul>
  );
}
