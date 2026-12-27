"use client";
import { useState } from "react";
import BookingDetail from "@/components/admin/BookingDetail";
import NewBooking from "@/components/admin/NewBooking";
import { Badge, Loading, PageTitle, formatDate, formatMoney, primary, useLoad } from "@/components/admin/ui";
import { holdsDates } from "@/lib/availability";
import type { Booking, Listing } from "@/lib/data-types";
import { toISODate } from "@/lib/date-utils";

type Tab = "upcoming" | "waiting" | "past" | "closed";

function tabOf(b: Booking, today: string): Tab {
  if (b.needsReview) return "waiting";
  if (b.status === "confirmed") return b.checkOut >= today ? "upcoming" : "past";
  // Un virement en retard peut encore arriver : il reste visible jusqu'à l'annulation
  if (b.status === "pending" && b.paymentProvider === "transfer") return "waiting";
  return holdsDates(b) ? "waiting" : "closed";
}

const tabs: { id: Tab; label: string; empty: string }[] = [
  { id: "upcoming", label: "À venir", empty: "Aucune réservation à venir." },
  { id: "waiting", label: "En attente", empty: "Aucun paiement attendu." },
  { id: "past", label: "Passées", empty: "Aucun séjour passé." },
  { id: "closed", label: "Annulées", empty: "Aucune réservation annulée ou abandonnée." },
];

export default function AdminBookings() {
  const bookings = useLoad<Booking[]>("/api/admin/bookings");
  const listings = useLoad<Listing[]>("/api/admin/listings");
  const [tab, setTab] = useState<Tab>("upcoming");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Booking | null>(null);
  const [creating, setCreating] = useState(false);

  if (!bookings.data || !listings.data) return <Loading error={bookings.error ?? listings.error} />;

  const today = toISODate(new Date());
  const inTab = (id: Tab) => bookings.data!.filter((b) => tabOf(b, today) === id);
  const query = search.trim().toLowerCase();
  const found = query
    ? bookings.data.filter((b) => [b.customerName, b.customerEmail, b.customerPhone, b.id].some((v) => v.toLowerCase().includes(query)))
    : inTab(tab);
  const shown = [...found].sort((a, b) =>
    tab === "upcoming" ? a.checkIn.localeCompare(b.checkIn) : b.checkIn.localeCompare(a.checkIn)
  );

  return (
    <div>
      <PageTitle title="Réservations">
        <button className={primary} onClick={() => setCreating(true)}>Nouvelle réservation</button>
      </PageTitle>

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            aria-pressed={tab === t.id && !query}
            onClick={() => { setTab(t.id); setSearch(""); }}
            className={`rounded-full border px-4 py-2 text-sm ${tab === t.id && !query ? "border-black bg-black text-white" : "border-ink/45"}`}
          >
            {t.label} ({inTab(t.id).length})
          </button>
        ))}
        <div className="w-full md:ml-auto md:w-64">
        <input
          type="search"
          aria-label="Rechercher un client"
          placeholder="Rechercher un client"
          className="field"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="rounded-photo bg-white p-7">{query ? "Aucun résultat." : tabs.find((t) => t.id === tab)!.empty}</p>
      ) : (
        <ul className="divide-y divide-ink/15 overflow-hidden rounded-photo bg-white">
          {shown.map((b) => (
            <li key={b.id}>
              <button
                onClick={() => setSelected(b)}
                className="grid w-full items-center gap-x-6 gap-y-2 p-5 text-left hover:bg-sand/40 md:grid-cols-[1.4fr_1.4fr_1fr_auto]"
              >
                <span><span className="font-semibold">{b.customerName}</span><span className="block text-sm">{b.listingName}</span></span>
                <span className="text-sm">{formatDate(b.checkIn)} au {formatDate(b.checkOut)}<span className="block">{b.guests} voyageur{b.guests > 1 ? "s" : ""}</span></span>
                <span className="text-sm">{formatMoney(b.totalAmount, b.currency)}<span className="block">acompte {formatMoney(b.depositAmount, b.currency)}</span></span>
                <span><Badge booking={b} /></span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {selected && <BookingDetail booking={selected} onClose={() => setSelected(null)} onChange={bookings.reload} />}
      {creating && <NewBooking listings={listings.data} onClose={() => setCreating(false)} onCreated={bookings.reload} />}
    </div>
  );
}
