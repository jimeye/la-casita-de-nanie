"use client";
import Link from "next/link";
import { useState } from "react";
import BookingDetail from "@/components/admin/BookingDetail";
import NewBooking from "@/components/admin/NewBooking";
import Planning from "@/components/admin/Planning";
import { Badge, Loading, PageTitle, Panel, formatDate, formatMoney, primary, useLoad } from "@/components/admin/ui";
import type { BlockedRange, Booking, Listing, SiteSettings } from "@/lib/data-types";
import { addDays, toISODate } from "@/lib/date-utils";

type Setup = { settings: SiteSettings; configured: Record<string, boolean>; database: boolean; email: boolean };

export default function AdminDashboard() {
  const bookings = useLoad<Booking[]>("/api/admin/bookings");
  const blocked = useLoad<BlockedRange[]>("/api/admin/blocked-dates");
  const listings = useLoad<Listing[]>("/api/admin/listings");
  const setup = useLoad<Setup>("/api/admin/settings");
  const [selected, setSelected] = useState<Booking | null>(null);
  const [creating, setCreating] = useState(false);

  if (!bookings.data || !blocked.data || !listings.data || !setup.data) {
    return <Loading error={bookings.error ?? blocked.error ?? listings.error ?? setup.error} />;
  }

  const today = toISODate(new Date());
  const inAMonth = toISODate(addDays(new Date(), 30));
  const confirmed = bookings.data.filter((b) => b.status === "confirmed");
  const current = confirmed.filter((b) => b.checkOut >= today).sort((a, b) => a.checkIn.localeCompare(b.checkIn));
  const transfers = bookings.data.filter((b) => b.status === "pending" && b.paymentProvider === "transfer" && b.paymentStatus === "pending");
  const review = bookings.data.filter((b) => b.needsReview);
  const sum = (list: Booking[], key: "depositAmount" | "balanceAmount") => list.reduce((n, b) => n + b[key], 0);
  const ready = setup.data.database && setup.data.email && (Boolean(setup.data.settings.bank) || Object.values(setup.data.configured).some(Boolean));

  const stats = [
    { label: "Arrivées sous 30 jours", value: current.filter((b) => b.checkIn >= today && b.checkIn <= inAMonth).length },
    { label: "Séjours à venir ou en cours", value: current.length },
    { label: "Acomptes reçus sur ces séjours", value: formatMoney(sum(current.filter((b) => b.paymentStatus === "paid"), "depositAmount")) },
    { label: "Soldes à encaisser sur place", value: formatMoney(sum(current.filter((b) => !b.balancePaid), "balanceAmount")) },
  ];

  return (
    <div>
      <PageTitle title="Bonjour">
        <button className={primary} onClick={() => setCreating(true)} disabled={!setup.data.database}>Nouvelle réservation</button>
      </PageTitle>

      {!ready && (
        <p className="mb-6 rounded-photo border border-black p-5">
          La réservation en ligne n’est pas encore ouverte. <Link href="/admin/settings" className="underline">Voir ce qui manque</Link>
        </p>
      )}
      {review.map((b) => (
        <button key={b.id} onClick={() => setSelected(b)} className="mb-3 block w-full rounded-photo border border-error p-5 text-left text-error">
          Paiement à vérifier : {b.customerName}, {formatDate(b.checkIn)} au {formatDate(b.checkOut)}
        </button>
      ))}

      {transfers.map((b) => (
        <button key={b.id} onClick={() => setSelected(b)} className="mb-3 flex w-full flex-wrap items-center justify-between gap-3 rounded-photo border border-black p-5 text-left">
          <span>Virement de {formatMoney(b.depositAmount, b.currency)} : {b.customerName}, référence {b.id.slice(0, 8).toUpperCase()}</span>
          <Badge booking={b} />
        </button>
      ))}

      <dl className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-photo bg-ink/15 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col-reverse justify-end gap-1 bg-white p-5">
            <dt className="text-sm">{s.label}</dt>
            <dd className="text-2xl font-light md:text-3xl">{s.value}</dd>
          </div>
        ))}
      </dl>

      <Panel>
        <Planning bookings={bookings.data} blocked={blocked.data} listings={listings.data} onSelect={setSelected} />
      </Panel>

      <Panel title="Prochains séjours">
        {current.length === 0 ? (
          <p>Aucun séjour à venir.</p>
        ) : (
          <ul className="divide-y divide-ink/15">
            {current.slice(0, 6).map((b) => (
              <li key={b.id}>
                <button onClick={() => setSelected(b)} className="flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3.5 text-left hover:opacity-60">
                  <span>
                    <span className="font-semibold">{b.customerName}</span>, {b.listingName}
                    <span className="block text-sm">{formatDate(b.checkIn)} au {formatDate(b.checkOut)}</span>
                  </span>
                  <Badge booking={b} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {selected && <BookingDetail booking={selected} onClose={() => setSelected(null)} onChange={bookings.reload} />}
      {creating && <NewBooking listings={listings.data} onClose={() => setCreating(false)} onCreated={bookings.reload} />}
    </div>
  );
}
