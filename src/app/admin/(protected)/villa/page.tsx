"use client";
import { useEffect, useState } from "react";
import type { VillaData } from "@/lib/data-types";

export default function AdminVillaPage() {
  const [villa, setVilla] = useState<VillaData | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/admin/villa")
      .then((r) => r.json())
      .then(setVilla);
  }, []);

  async function handleSave() {
    if (!villa) return;
    setSaving(true);
    setSaved(false);
    await fetch("/api/admin/villa", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(villa),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  if (!villa) return <p>Chargement…</p>;

  function updateAmenity(index: number, locale: "fr" | "en" | "es", value: string) {
    if (!villa) return;
    const amenities = [...villa.amenities];
    amenities[index] = { ...amenities[index], [locale]: value };
    setVilla({ ...villa, amenities });
  }

  return (
    <div>
      <h1 className="text-2xl font-serif mb-8">Fiche villa</h1>

      <Section title="Général">
        <Field label="Nom">
          <input className="input" value={villa.name} onChange={(e) => setVilla({ ...villa, name: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Chambres">
            <input type="number" className="input" value={villa.bedrooms} onChange={(e) => setVilla({ ...villa, bedrooms: Number(e.target.value) })} />
          </Field>
          <Field label="Salles de bain">
            <input type="number" className="input" value={villa.bathrooms} onChange={(e) => setVilla({ ...villa, bathrooms: Number(e.target.value) })} />
          </Field>
          <Field label="Voyageurs max">
            <input type="number" className="input" value={villa.maxGuests} onChange={(e) => setVilla({ ...villa, maxGuests: Number(e.target.value) })} />
          </Field>
          <Field label="Piscine">
            <select className="input" value={villa.hasPool ? "yes" : "no"} onChange={(e) => setVilla({ ...villa, hasPool: e.target.value === "yes" })}>
              <option value="yes">Oui</option>
              <option value="no">Non</option>
            </select>
          </Field>
        </div>
        <Field label="Adresse">
          <input className="input" value={villa.address} onChange={(e) => setVilla({ ...villa, address: e.target.value })} />
        </Field>
      </Section>

      <Section title="Tarifs">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Prix / nuit">
            <input type="number" className="input" value={villa.pricePerNight} onChange={(e) => setVilla({ ...villa, pricePerNight: Number(e.target.value) })} />
          </Field>
          <Field label="Frais de ménage">
            <input type="number" className="input" value={villa.cleaningFee} onChange={(e) => setVilla({ ...villa, cleaningFee: Number(e.target.value) })} />
          </Field>
          <Field label="Acompte (%)">
            <input type="number" className="input" value={villa.depositPercent} onChange={(e) => setVilla({ ...villa, depositPercent: Number(e.target.value) })} />
          </Field>
          <Field label="Séjour min (nuits)">
            <input type="number" className="input" value={villa.minNights} onChange={(e) => setVilla({ ...villa, minNights: Number(e.target.value) })} />
          </Field>
          <Field label="Devise">
            <input className="input" value={villa.currency} onChange={(e) => setVilla({ ...villa, currency: e.target.value })} />
          </Field>
        </div>
      </Section>

      <Section title="Contact">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Email">
            <input className="input" value={villa.contactEmail} onChange={(e) => setVilla({ ...villa, contactEmail: e.target.value })} />
          </Field>
          <Field label="Téléphone">
            <input className="input" value={villa.contactPhone} onChange={(e) => setVilla({ ...villa, contactPhone: e.target.value })} />
          </Field>
        </div>
      </Section>

      <Section title="Accroche (par langue)">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(["fr", "en", "es"] as const).map((locale) => (
            <Field key={locale} label={locale.toUpperCase()}>
              <input
                className="input"
                value={villa.tagline[locale]}
                onChange={(e) => setVilla({ ...villa, tagline: { ...villa.tagline, [locale]: e.target.value } })}
              />
            </Field>
          ))}
        </div>
      </Section>

      <Section title="Description (par langue)">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(["fr", "en", "es"] as const).map((locale) => (
            <Field key={locale} label={locale.toUpperCase()}>
              <textarea
                rows={6}
                className="input"
                value={villa.description[locale]}
                onChange={(e) => setVilla({ ...villa, description: { ...villa.description, [locale]: e.target.value } })}
              />
            </Field>
          ))}
        </div>
      </Section>

      <Section title="Équipements">
        <div className="space-y-3">
          {villa.amenities.map((a, i) => (
            <div key={i} className="grid grid-cols-3 gap-3">
              <input className="input" value={a.fr} onChange={(e) => updateAmenity(i, "fr", e.target.value)} placeholder="FR" />
              <input className="input" value={a.en} onChange={(e) => updateAmenity(i, "en", e.target.value)} placeholder="EN" />
              <input className="input" value={a.es} onChange={(e) => updateAmenity(i, "es", e.target.value)} placeholder="ES" />
            </div>
          ))}
          <button
            type="button"
            className="text-sm text-terracotta underline"
            onClick={() => setVilla({ ...villa, amenities: [...villa.amenities, { fr: "", en: "", es: "" }] })}
          >
            + Ajouter un équipement
          </button>
        </div>
      </Section>

      <button
        onClick={handleSave}
        disabled={saving}
        className="rounded-full bg-terracotta text-white px-8 py-3 text-sm tracking-wide hover:bg-terracotta-dark transition-colors disabled:opacity-40"
      >
        {saving ? "Enregistrement…" : saved ? "Enregistré ✓" : "Enregistrer"}
      </button>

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

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-10">
      <h2 className="text-xs uppercase tracking-wide text-ink/50 mb-4">{title}</h2>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="text-xs text-ink/50">{label}</span>
      {children}
    </label>
  );
}
