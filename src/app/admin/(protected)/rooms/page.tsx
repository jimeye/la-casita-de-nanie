"use client";
import LocalizedField from "@/components/admin/LocalizedField";
import { Loading, NumberField, PageTitle, Panel, SaveBar, api, formatMoney, primary, secondary, useAction, useLoad } from "@/components/admin/ui";
import type { Booking, Listing } from "@/lib/data-types";
import { toISODate } from "@/lib/date-utils";
import { quote } from "@/lib/pricing";

const empty = (order: number): Listing => ({
  id: crypto.randomUUID(),
  type: "room",
  order,
  name: { fr: "", en: "", es: "" },
  description: { fr: "", en: "", es: "" },
  capacity: 2,
  bedrooms: 1,
  pricePerNight: 150,
  cleaningFee: 20,
  minNights: 1,
});

export default function AdminRooms() {
  const { data: listings, setData, error } = useLoad<Listing[]>("/api/admin/listings");
  const bookings = useLoad<Booking[]>("/api/admin/bookings");
  const { status, run, busy, clear } = useAction();
  if (!listings || !bookings.data) return <Loading error={error ?? bookings.error} />;

  const change = (id: string, patch: Partial<Listing>) => {
    clear();
    setData(listings.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  };

  const today = toISODate(new Date());
  const hasStays = (id: string) => bookings.data!.some((b) => b.listingId === id && b.status !== "cancelled" && b.checkOut >= today);

  function remove(l: Listing) {
    if (hasStays(l.id)) return window.alert("Cette chambre a des réservations à venir : annulez-les d’abord.");
    if (!window.confirm(`Retirer « ${l.name.fr || "Sans nom"} » du site ? Ce sera effectif après « Enregistrer ».`)) return;
    clear();
    setData(listings!.filter((x) => x.id !== l.id));
  }

  return (
    <div>
      <PageTitle title="Chambres et prix">
        <button className={secondary} onClick={() => setData([...listings, empty(listings.length + 1)])}>Ajouter une chambre</button>
      </PageTitle>
      {listings.map((l) => {
        const nights = Math.max(l.minNights || 1, 3);
        const example = quote(l, nights);
        return (
          <Panel key={l.id} title={l.name.fr || "Nouvelle chambre"}>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
                <NumberField label="Prix par nuit (€)" min={1} step="0.01" value={l.pricePerNight} onChange={(n) => change(l.id, { pricePerNight: n })} />
                <NumberField label="Ménage (€)" step="0.01" value={l.cleaningFee} onChange={(n) => change(l.id, { cleaningFee: n })} />
                <NumberField label="Nuits minimum" min={1} value={l.minNights} onChange={(n) => change(l.id, { minNights: n })} />
                <NumberField label="Voyageurs max" min={1} value={l.capacity} onChange={(n) => change(l.id, { capacity: n })} />
                <NumberField label="Chambres" min={1} value={l.bedrooms} onChange={(n) => change(l.id, { bedrooms: n })} />
              </div>
              {Number.isFinite(example.total) && (
                <p className="text-sm">
                  Exemple, {nights} nuits : {formatMoney(example.total)}, dont {formatMoney(example.deposit)} d’acompte (30 %) et{" "}
                  {formatMoney(example.balance)} sur place.
                </p>
              )}
              <LocalizedField label="Nom" value={l.name} onChange={(name) => change(l.id, { name })} />
              <LocalizedField label="Description" rows={4} value={l.description} onChange={(description) => change(l.id, { description })} />
              {l.type === "room" && (
                <button className="text-sm text-error underline" onClick={() => remove(l)}>Retirer cette chambre</button>
              )}
            </div>
          </Panel>
        );
      })}
      <SaveBar status={status}>
        <button className={primary} disabled={busy} onClick={() => run(() => api("/api/admin/listings", "PUT", listings), "Enregistré, le site est à jour")}>
          Enregistrer
        </button>
      </SaveBar>
    </div>
  );
}
