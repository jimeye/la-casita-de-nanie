"use client";
import { useEffect, useState } from "react";
import type { Listing, ListingType } from "@/lib/data-types";

const emptyListing = (): Listing => ({
  id: crypto.randomUUID(),
  type: "room",
  order: 99,
  name: { fr: "", en: "", es: "" },
  description: { fr: "", en: "", es: "" },
  capacity: 2,
  bedrooms: 1,
  pricePerNight: 150,
  cleaningFee: 20,
  depositPercent: 30,
  minNights: 1,
});

export default function AdminRoomsPage() {
  const [listings, setListings] = useState<Listing[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/admin/listings")
      .then((r) => r.json())
      .then(setListings);
  }, []);

  async function save(updated: Listing[]) {
    setListings(updated);
    setSaving(true);
    setSaved(false);
    await fetch("/api/admin/listings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function updateListing(id: string, patch: Partial<Listing>) {
    if (!listings) return;
    setListings(listings.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }

  function updateLocalized(id: string, field: "name" | "description", locale: "fr" | "en" | "es", value: string) {
    if (!listings) return;
    const listing = listings.find((l) => l.id === id);
    if (!listing) return;
    updateListing(id, { [field]: { ...listing[field], [locale]: value } });
  }

  function addRoom() {
    if (!listings) return;
    save([...listings, emptyListing()]);
  }

  function removeListing(id: string) {
    if (!listings) return;
    save(listings.filter((l) => l.id !== id));
  }

  if (!listings) return <p>Chargement…</p>;

  return (
    <div>
      <h1 className="text-2xl font-serif mb-2">Chambres &amp; offres</h1>
      <p className="text-sm text-ink/60 mb-8">
        Gérez ici chaque chambre en location individuelle et l&apos;offre &laquo;&nbsp;maison entière&nbsp;&raquo;.
        Toute réservation sur une chambre bloque automatiquement l&apos;option maison entière, et inversement.
        Entre les chambres, une nuit où les 3 autres chambres seraient déjà occupées bloque automatiquement
        la dernière restante : il reste toujours au moins une chambre libre pour vous.
      </p>

      <div className="space-y-8">
        {listings
          .sort((a, b) => a.order - b.order)
          .map((listing) => (
            <div key={listing.id} className="border border-black/10 bg-white p-6">
              <div className="flex items-center justify-between mb-6">
                <select
                  value={listing.type}
                  onChange={(e) => updateListing(listing.id, { type: e.target.value as ListingType })}
                  className="input w-auto"
                >
                  <option value="room">Chambre</option>
                  <option value="whole-house">Maison entière</option>
                </select>
                <button onClick={() => removeListing(listing.id)} className="text-terracotta text-xs">
                  Supprimer
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                {(["fr", "en", "es"] as const).map((locale) => (
                  <label key={locale} className="block text-sm">
                    <span className="text-xs text-ink/50">Nom ({locale.toUpperCase()})</span>
                    <input
                      className="input"
                      value={listing.name[locale]}
                      onChange={(e) => updateLocalized(listing.id, "name", locale, e.target.value)}
                    />
                  </label>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                {(["fr", "en", "es"] as const).map((locale) => (
                  <label key={locale} className="block text-sm">
                    <span className="text-xs text-ink/50">Description ({locale.toUpperCase()})</span>
                    <textarea
                      rows={3}
                      className="input"
                      value={listing.description[locale]}
                      onChange={(e) => updateLocalized(listing.id, "description", locale, e.target.value)}
                    />
                  </label>
                ))}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <label className="block text-sm">
                  <span className="text-xs text-ink/50">Voyageurs max</span>
                  <input
                    type="number"
                    className="input"
                    value={listing.capacity}
                    onChange={(e) => updateListing(listing.id, { capacity: Number(e.target.value) })}
                  />
                </label>
                <label className="block text-sm">
                  <span className="text-xs text-ink/50">Chambres incluses</span>
                  <input
                    type="number"
                    className="input"
                    value={listing.bedrooms}
                    onChange={(e) => updateListing(listing.id, { bedrooms: Number(e.target.value) })}
                  />
                </label>
                <label className="block text-sm">
                  <span className="text-xs text-ink/50">Prix / nuit</span>
                  <input
                    type="number"
                    className="input"
                    value={listing.pricePerNight}
                    onChange={(e) => updateListing(listing.id, { pricePerNight: Number(e.target.value) })}
                  />
                </label>
                <label className="block text-sm">
                  <span className="text-xs text-ink/50">Frais de ménage</span>
                  <input
                    type="number"
                    className="input"
                    value={listing.cleaningFee}
                    onChange={(e) => updateListing(listing.id, { cleaningFee: Number(e.target.value) })}
                  />
                </label>
                <label className="block text-sm">
                  <span className="text-xs text-ink/50">Séjour min (nuits)</span>
                  <input
                    type="number"
                    className="input"
                    value={listing.minNights}
                    onChange={(e) => updateListing(listing.id, { minNights: Number(e.target.value) })}
                  />
                </label>
              </div>
            </div>
          ))}
      </div>

      <div className="flex items-center gap-4 mt-8">
        <button onClick={addRoom} className="text-sm text-terracotta underline">
          + Ajouter une chambre
        </button>
        <button
          onClick={() => save(listings)}
          disabled={saving}
          className="rounded-full bg-terracotta text-white px-8 py-3 text-sm tracking-wide hover:bg-terracotta-dark transition-colors disabled:opacity-40"
        >
          {saving ? "Enregistrement…" : saved ? "Enregistré ✓" : "Enregistrer"}
        </button>
      </div>

      <style jsx global>{`
        .input {
          width: 100%;
          border: 1px solid rgba(0, 0, 0, 0.1);
          padding: 0.5rem 0.75rem;
          background: white;
          margin-top: 0.25rem;
        }
      `}</style>
    </div>
  );
}
