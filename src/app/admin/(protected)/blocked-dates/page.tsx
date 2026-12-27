"use client";
import { useState } from "react";
import { Field, Loading, PageTitle, Panel, StatusLine, api, formatDate, primary, useAction, useLoad } from "@/components/admin/ui";
import type { BlockedRange, Listing } from "@/lib/data-types";

export default function AdminBlockedDates() {
  const ranges = useLoad<BlockedRange[]>("/api/admin/blocked-dates");
  const listings = useLoad<Listing[]>("/api/admin/listings");
  const [start, setStart] = useState("");
  const { status, run, busy } = useAction();

  if (!ranges.data || !listings.data) return <Loading error={ranges.error ?? listings.error} />;

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const updated = await run(
      () => api<BlockedRange[]>("/api/admin/blocked-dates", "POST", Object.fromEntries(new FormData(form))),
      "Dates bloquées"
    );
    if (updated) {
      ranges.setData(updated);
      form.reset();
      setStart("");
    }
  }

  async function remove(id: string) {
    const updated = await run(() => api<BlockedRange[]>(`/api/admin/blocked-dates?id=${encodeURIComponent(id)}`, "DELETE"), "Dates libérées");
    if (updated) ranges.setData(updated);
  }

  const nameOf = (id?: string) => (id ? listings.data!.find((l) => l.id === id)?.name.fr ?? "Hébergement supprimé" : "Toute la maison");

  return (
    <div>
      <PageTitle title="Dates bloquées" />
      <Panel title="Fermer des dates à la réservation">
        <form onSubmit={add} className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Hébergement">
            <select className="field" name="listingId">
              <option value="">Toute la maison</option>
              {listings.data.filter((l) => l.type === "room").map((l) => <option key={l.id} value={l.id}>{l.name.fr}</option>)}
            </select>
          </Field>
          <Field label="Première nuit bloquée">
            <input className="field" type="date" name="start" required value={start} onChange={(e) => setStart(e.target.value)} />
          </Field>
          <Field label="De nouveau libre le"><input className="field" type="date" name="end" required min={start} /></Field>
          <Field label="Raison (facultatif)"><input className="field" name="reason" maxLength={200} /></Field>
          <div className="flex items-center gap-4 sm:col-span-2 lg:col-span-4">
            <button className={primary} disabled={busy}>Bloquer ces dates</button>
            <StatusLine status={status} />
          </div>
        </form>
      </Panel>
      <Panel title="Dates bloquées actuellement">
        {ranges.data.length === 0 ? (
          <p>Aucune date bloquée.</p>
        ) : (
          <ul className="divide-y divide-ink/15">
            {[...ranges.data].sort((a, b) => a.start.localeCompare(b.start)).map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                <span>
                  <span className="font-semibold">{nameOf(r.listingId)}</span>, {formatDate(r.start)} au {formatDate(r.end)}
                  {r.reason && <span className="block text-sm">{r.reason}</span>}
                </span>
                <button className="text-sm underline" disabled={busy} onClick={() => remove(r.id)}>Libérer</button>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
