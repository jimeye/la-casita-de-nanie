"use client";
import { useEffect, useState } from "react";

type Settings = {
  stripeEnabled: boolean;
  paypalEnabled: boolean;
  revolutEnabled: boolean;
  stripeConfigured: boolean;
  paypalConfigured: boolean;
  revolutConfigured: boolean;
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then(setSettings);
  }, []);

  async function toggle(key: "stripeEnabled" | "paypalEnabled" | "revolutEnabled") {
    if (!settings) return;
    const updated = { ...settings, [key]: !settings[key] };
    setSettings(updated);
    setSaving(true);
    await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stripeEnabled: updated.stripeEnabled,
        paypalEnabled: updated.paypalEnabled,
        revolutEnabled: updated.revolutEnabled,
      }),
    });
    setSaving(false);
  }

  if (!settings) return <p>Chargement…</p>;

  return (
    <div>
      <h1 className="text-2xl font-serif mb-8">Moyens de paiement</h1>
      <p className="text-sm text-ink/60 mb-8">
        Les clés API se configurent via les variables d&apos;environnement du serveur. Ici, activez ou désactivez
        temporairement un moyen de paiement déjà configuré.
      </p>

      <div className="space-y-4">
        <ProviderRow
          name="Stripe (carte bancaire)"
          configured={settings.stripeConfigured}
          enabled={settings.stripeEnabled}
          onToggle={() => toggle("stripeEnabled")}
        />
        <ProviderRow
          name="PayPal"
          configured={settings.paypalConfigured}
          enabled={settings.paypalEnabled}
          onToggle={() => toggle("paypalEnabled")}
        />
        <ProviderRow
          name="Revolut"
          configured={settings.revolutConfigured}
          enabled={settings.revolutEnabled}
          onToggle={() => toggle("revolutEnabled")}
        />
      </div>
      {saving && <p className="text-xs text-ink/40 mt-4">Enregistrement…</p>}
    </div>
  );
}

function ProviderRow({
  name,
  configured,
  enabled,
  onToggle,
}: {
  name: string;
  configured: boolean;
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between border border-black/10 bg-white p-5">
      <div>
        <p className="font-medium">{name}</p>
        <p className={`text-xs ${configured ? "text-ink/50" : "text-terracotta"}`}>
          {configured ? "Clés API configurées" : "Clés API manquantes (voir README)"}
        </p>
      </div>
      <button
        onClick={onToggle}
        disabled={!configured}
        className={`px-4 py-2 rounded-full text-sm ${
          enabled && configured ? "bg-terracotta text-white" : "bg-sand-dark text-ink/50"
        } disabled:opacity-40`}
      >
        {enabled && configured ? "Activé" : "Désactivé"}
      </button>
    </div>
  );
}
