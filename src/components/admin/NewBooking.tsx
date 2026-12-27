"use client";
import { useState } from "react";
import type { Booking, Listing } from "@/lib/data-types";
import { nightsBetween } from "@/lib/date-utils";
import { quote } from "@/lib/pricing";
import { Field, Modal, StatusLine, api, formatMoney, primary, useAction } from "./ui";

/** Réservation prise par téléphone ou message. */
export default function NewBooking({ listings, onClose, onCreated }: { listings: Listing[]; onClose: () => void; onCreated: () => void }) {
  const [listingId, setListingId] = useState(listings[0].id);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const { status, run, busy } = useAction();
  const listing = listings.find((l) => l.id === listingId)!;
  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;
  const price = quote(listing, nights);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? "");
    const created = await run(() =>
      api<Booking>("/api/admin/bookings", "POST", {
        listingId,
        checkIn,
        checkOut,
        guests: Number(f.get("guests")),
        customerName: text("name"),
        customerEmail: text("email"),
        customerPhone: text("phone"),
        locale: text("locale"),
        depositPaid: f.get("depositPaid") === "on",
        adminNote: text("note"),
      })
    );
    if (created) {
      onCreated();
      onClose();
    }
  }

  return (
    <Modal title="Nouvelle réservation" onClose={onClose}>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Hébergement">
          <select className="field" value={listingId} onChange={(e) => setListingId(e.target.value)}>
            {listings.map((l) => <option key={l.id} value={l.id}>{l.name.fr}</option>)}
          </select>
        </Field>
        <Field label={`Voyageurs (${listing.capacity} max)`}>
          <input className="field" name="guests" type="number" min={1} max={listing.capacity} defaultValue={1} required />
        </Field>
        <Field label="Arrivée">
          <input className="field" type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} required />
        </Field>
        <Field label="Départ">
          <input className="field" type="date" min={checkIn} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} required />
        </Field>
        <Field label="Nom du client"><input className="field" name="name" minLength={2} required /></Field>
        <Field label="Téléphone"><input className="field" name="phone" type="tel" /></Field>
        <Field label="Email"><input className="field" name="email" type="email" /></Field>
        <Field label="Langue">
          <select className="field" name="locale">
            <option value="fr">Français</option>
            <option value="en">Anglais</option>
            <option value="es">Espagnol</option>
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="Note privée"><textarea className="field" name="note" rows={2} /></Field>
        </div>
        <label className="flex items-center gap-3 sm:col-span-2">
          <input type="checkbox" name="depositPaid" className="size-5 accent-black" />
          Acompte de 30 % déjà reçu
        </label>
        {nights > 0 && (
          <p className="sm:col-span-2">
            {nights} nuit{nights > 1 ? "s" : ""} : {formatMoney(price.total)}, dont {formatMoney(price.deposit)} d’acompte et{" "}
            {formatMoney(price.balance)} sur place.
          </p>
        )}
        <div className="flex items-center gap-4 sm:col-span-2">
          <button className={primary} disabled={busy}>Enregistrer</button>
          <StatusLine status={status} />
        </div>
        <p className="text-sm text-stone sm:col-span-2">Aucun email n’est envoyé au client pour une réservation saisie ici.</p>
      </form>
    </Modal>
  );
}
