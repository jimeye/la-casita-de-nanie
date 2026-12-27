"use client";
import LocalizedField from "@/components/admin/LocalizedField";
import { Field, Loading, NumberField, PageTitle, Panel, SaveBar, api, primary, secondary, useAction, useLoad } from "@/components/admin/ui";
import type { VillaData } from "@/lib/data-types";

export default function AdminVilla() {
  const { data: villa, setData, error } = useLoad<VillaData>("/api/admin/villa");
  const { status, run, busy, clear } = useAction();
  if (!villa) return <Loading error={error} />;

  const change = (patch: Partial<VillaData>) => {
    clear();
    setData({ ...villa, ...patch });
  };
  const text = (label: string, key: "name" | "address" | "city" | "currency" | "contactEmail" | "contactPhone" | "instagram" | "facebook", type = "text") => (
    <Field label={label}>
      <input className="field" type={type} value={villa[key] ?? ""} onChange={(e) => change({ [key]: e.target.value })} />
    </Field>
  );

  return (
    <div>
      <PageTitle title="La maison" />
      <Panel title="Contact">
        <div className="grid gap-4 sm:grid-cols-2">
          {text("Email", "contactEmail", "email")}
          {text("Téléphone / WhatsApp", "contactPhone", "tel")}
          {text("Instagram (adresse complète)", "instagram", "url")}
          {text("Facebook (adresse complète)", "facebook", "url")}
        </div>
      </Panel>
      <Panel title="Présentation">
        <div className="space-y-4">
          <LocalizedField label="Accroche" value={villa.tagline} onChange={(tagline) => change({ tagline })} />
          <LocalizedField label="Description" rows={7} value={villa.description} onChange={(description) => change({ description })} />
        </div>
      </Panel>
      <Panel title="Lieu et capacité">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {text("Nom", "name")}
          {text("Adresse", "address")}
          {text("Ville", "city")}
          <NumberField label="Chambres" value={villa.bedrooms} onChange={(bedrooms) => change({ bedrooms })} />
          <NumberField label="Salles de bain" value={villa.bathrooms} onChange={(bathrooms) => change({ bathrooms })} />
          {text("Devise (EUR)", "currency")}
        </div>
        <label className="mt-5 flex items-center gap-3">
          <input type="checkbox" className="size-5 accent-black" checked={villa.hasPool} onChange={(e) => change({ hasPool: e.target.checked })} />
          La maison a une piscine
        </label>
      </Panel>
      <Panel title="Équipements">
        <div className="space-y-6">
          {villa.amenities.map((a, i) => (
            <div key={i}>
              <LocalizedField
                label={`Équipement ${i + 1}`}
                value={a}
                onChange={(v) => change({ amenities: villa.amenities.map((x, j) => (j === i ? v : x)) })}
              />
              <button className="mt-2 text-sm underline" onClick={() => change({ amenities: villa.amenities.filter((_, j) => j !== i) })}>
                Retirer l’équipement {i + 1}
              </button>
            </div>
          ))}
          <button className={secondary} onClick={() => change({ amenities: [...villa.amenities, { fr: "", en: "", es: "" }] })}>
            Ajouter un équipement
          </button>
        </div>
      </Panel>
      <SaveBar status={status}>
        <button className={primary} disabled={busy} onClick={() => run(() => api("/api/admin/villa", "PUT", villa), "Enregistré, le site est à jour")}>
          Enregistrer
        </button>
      </SaveBar>
    </div>
  );
}
