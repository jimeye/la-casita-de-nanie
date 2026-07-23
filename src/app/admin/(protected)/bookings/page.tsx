"use client";
import { useEffect, useState } from "react";
import type { Booking, BookingStatus } from "@/lib/data-types";

const statusLabels: Record<BookingStatus, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  cancelled: "Annulée",
};

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    fetch("/api/admin/bookings")
      .then((r) => r.json())
      .then(setBookings);
  }, []);

  async function updateStatus(id: string, status: BookingStatus) {
    await fetch("/api/admin/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
  }

  return (
    <div>
      <h1 className="text-2xl font-serif mb-8">Réservations</h1>
      <div className="overflow-x-auto border border-black/10 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-black/10 text-left text-xs uppercase tracking-wide text-ink/50">
              <th className="p-3">Client</th>
              <th className="p-3">Dates</th>
              <th className="p-3">Voyageurs</th>
              <th className="p-3">Total</th>
              <th className="p-3">Acompte</th>
              <th className="p-3">Paiement</th>
              <th className="p-3">Statut</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id} className="border-b border-black/5">
                <td className="p-3">
                  <p className="font-medium">{b.customerName}</p>
                  <p className="text-ink/50 text-xs">{b.customerEmail}</p>
                  <p className="text-ink/50 text-xs">{b.customerPhone}</p>
                </td>
                <td className="p-3 whitespace-nowrap">
                  {b.checkIn} → {b.checkOut}
                  <p className="text-ink/50 text-xs">{b.nights} nuits</p>
                </td>
                <td className="p-3">{b.guests}</td>
                <td className="p-3">{b.totalAmount} {b.currency}</td>
                <td className="p-3">
                  {b.depositAmount} {b.currency}
                  <p className="text-ink/50 text-xs">{b.paymentStatus}</p>
                </td>
                <td className="p-3">{b.paymentProvider || "—"}</td>
                <td className="p-3">
                  <select
                    value={b.status}
                    onChange={(e) => updateStatus(b.id, e.target.value as BookingStatus)}
                    className="border border-black/10 px-2 py-1"
                  >
                    {(Object.keys(statusLabels) as BookingStatus[]).map((s) => (
                      <option key={s} value={s}>
                        {statusLabels[s]}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
            {bookings.length === 0 && (
              <tr>
                <td className="p-6 text-center text-ink/40" colSpan={7}>
                  Aucune réservation pour le moment.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
