"use client";
import { useEffect, useState } from "react";
import type { BlockedRange, Listing } from "@/lib/data-types";

export default function AdminBlockedDatesPage() {
  const [ranges, setRanges] = useState<BlockedRange[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [reason, setReason] = useState("");
  const [listingId, setListingId] = useState("");

  useEffect(() => {
    fetch("/api/admin/blocked-dates")
      .then((r) => r.json())
      .then(setRanges);
    fetch("/api/admin/listings")
      .then((r) => r.json())
      .then(setListings);
  }, []);

  async function addRange() {
    if (!start || !end) return;
    const res = await fetch("/api/admin/blocked-dates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ start, end, reason, listingId: listingId || undefined }),
    });
    const data = await res.json();
    if (data.ok) {
      setRanges(data.ranges);
      setStart("");
      setEnd("");
      setReason("");
      setListingId("");
    }
  }

  async function removeRange(id: string) {
    const res = await fetch(`/api/admin/blocked-dates?id=${id}`, { method: "DELETE" });
    const data = await res.json();
    if (data.ok) setRanges(data.ranges);
  }

  function listingLabel(id?: string) {
    if (!id) return "Toute la maison";
    return listings.find((l) => l.id === id)?.name.fr || id;
  }

  return (
    <div>
      <h1 className="text-2xl font-serif mb-8">Disponibilités</h1>
      <p className="text-sm text-ink/60 mb-6">
        Les réservations confirmées bloquent automatiquement les dates concernées (une réservation de
        chambre bloque aussi l&apos;option maison entière). Utilisez ce module pour bloquer manuellement
        d&apos;autres périodes (travaux, usage personnel…), sur une chambre précise ou sur toute la maison.
      </p>

      <div className="border border-black/10 bg-white p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_1fr_auto] gap-3">
          <label className="text-sm">
            <span className="text-xs text-ink/50">Début</span>
            <input type="date" className="w-full border border-black/10 px-3 py-2 mt-1" value={start} onChange={(e) => setStart(e.target.value)} />
          </label>
          <label className="text-sm">
            <span className="text-xs text-ink/50">Fin</span>
            <input type="date" className="w-full border border-black/10 px-3 py-2 mt-1" value={end} onChange={(e) => setEnd(e.target.value)} />
          </label>
          <label className="text-sm">
            <span className="text-xs text-ink/50">Chambre concernée</span>
            <select
              className="w-full border border-black/10 px-3 py-2 mt-1"
              value={listingId}
              onChange={(e) => setListingId(e.target.value)}
            >
              <option value="">Toute la maison</option>
              {listings
                .filter((l) => l.type === "room")
                .map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name.fr}
                  </option>
                ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="text-xs text-ink/50">Raison (optionnel)</span>
            <input className="w-full border border-black/10 px-3 py-2 mt-1" value={reason} onChange={(e) => setReason(e.target.value)} />
          </label>
          <button onClick={addRange} className="self-end rounded-full bg-terracotta text-white px-6 py-2 text-sm h-fit">
            Bloquer
          </button>
        </div>
      </div>

      <div className="border border-black/10 bg-white divide-y divide-black/5">
        {ranges.map((r) => (
          <div key={r.id} className="flex items-center justify-between p-4 text-sm">
            <span>
              {r.start} → {r.end} <span className="text-ink/50">— {listingLabel(r.listingId)}</span>{" "}
              {r.reason && <span className="text-ink/50">({r.reason})</span>}
            </span>
            <button onClick={() => removeRange(r.id)} className="text-terracotta text-xs">
              Débloquer
            </button>
          </div>
        ))}
        {ranges.length === 0 && <p className="p-6 text-center text-ink/40 text-sm">Aucun blocage manuel.</p>}
      </div>
    </div>
  );
}
