"use client";
import { Field, Loading, PageTitle, Panel, StatusLine, api, primary, secondary, useAction, useLoad } from "@/components/admin/ui";
import type { BankAccount, SiteSettings } from "@/lib/data-types";

type Setup = {
  settings: SiteSettings;
  configured: { stripe: boolean; paypal: boolean; revolut: boolean };
  database: boolean;
  email: boolean;
  stripeWebhook: boolean;
};

const providers = [
  { id: "stripe", key: "stripeEnabled", name: "Carte bancaire (Stripe)", vars: "STRIPE_SECRET_KEY" },
  { id: "paypal", key: "paypalEnabled", name: "PayPal", vars: "PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET et PAYPAL_MODE" },
  { id: "revolut", key: "revolutEnabled", name: "Revolut", vars: "REVOLUT_API_KEY et REVOLUT_MODE" },
] as const;

export default function AdminSettings() {
  const { data, setData, error } = useLoad<Setup>("/api/admin/settings");
  const { status, run, busy } = useAction();
  const bankAction = useAction();
  if (!data) return <Loading error={error} />;

  async function toggle(key: "stripeEnabled" | "paypalEnabled" | "revolutEnabled") {
    const settings = { ...data!.settings, [key]: !data!.settings[key] };
    const saved = await run(() => api<SiteSettings>("/api/admin/settings", "PUT", settings));
    if (saved) setData({ ...data!, settings: saved });
  }

  async function saveBank(bank?: BankAccount) {
    const saved = await bankAction.run(() => api<SiteSettings>("/api/admin/settings", "PUT", { ...data!.settings, bank }));
    if (saved) setData({ ...data!, settings: saved });
  }

  const checks = [
    { ok: data.database, label: "Base de données", help: "à connecter dans Vercel : sans elle, rien ne peut être enregistré" },
    { ok: Boolean(data.settings.bank) || Object.values(data.configured).some(Boolean), label: "Moyen de paiement", help: "enregistrez votre IBAN ci-dessous" },
    { ok: data.email, label: "Emails de confirmation", help: "variables RESEND_API_KEY, RESEND_FROM_EMAIL et ADMIN_EMAIL" },
    ...(data.configured.stripe
      ? [{ ok: data.stripeWebhook, label: "Notifications Stripe", help: "variable STRIPE_WEBHOOK_SECRET : sans elle, un client qui ferme la page après avoir payé n’est pas confirmé" }]
      : []),
  ];

  return (
    <div>
      <PageTitle title="Paiements" />
      <Panel title="Réservation en ligne">
        <ul className="divide-y divide-ink/15">
          {checks.map((c) => (
            <li key={c.label} className="flex flex-wrap justify-between gap-x-6 py-3.5">
              <span className="font-semibold">{c.label}</span>
              <span className={c.ok ? "" : "text-error"}>{c.ok ? "Prêt" : `Manquant : ${c.help}`}</span>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm">
          Le client règle 30 % du séjour à la réservation, le reste sur place.
        </p>
      </Panel>
      <BankForm bank={data.settings.bank} onSave={saveBank} status={bankAction.status} busy={bankAction.busy} />
      <Panel title="Paiement en ligne (facultatif)">
        <p className="text-sm">Les clés se saisissent dans Vercel (Settings, Environment Variables), jamais ici.</p>
        <ul className="divide-y divide-ink/15">
          {providers.map((p) => {
            const on = data.configured[p.id] && data.settings[p.key];
            return (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <span>
                  <span className="font-semibold">{p.name}</span>
                  {!data.configured[p.id] && <span className="block text-sm">Clés manquantes : {p.vars}</span>}
                </span>
                <button
                  role="switch"
                  aria-checked={on}
                  aria-label={p.name}
                  disabled={busy || !data.configured[p.id]}
                  onClick={() => toggle(p.key)}
                  className={`rounded-full border border-black px-5 py-2 text-sm disabled:opacity-50 ${on ? "bg-black text-white" : ""}`}
                >
                  {on ? "Activé" : "Désactivé"}
                </button>
              </li>
            );
          })}
        </ul>
        <StatusLine status={status} />
      </Panel>
    </div>
  );
}

function BankForm({
  bank,
  onSave,
  status,
  busy,
}: {
  bank?: BankAccount;
  onSave: (bank?: BankAccount) => void;
  status: React.ComponentProps<typeof StatusLine>["status"];
  busy: boolean;
}) {
  return (
    <Panel title="Acompte par virement">
      <form
        key={bank?.iban}
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          onSave({ holder: String(f.get("holder")), iban: String(f.get("iban")), bic: String(f.get("bic")) });
        }}
      >
        <Field label="Titulaire du compte"><input className="field" name="holder" required maxLength={70} defaultValue={bank?.holder} /></Field>
        <Field label="BIC (facultatif)"><input className="field" name="bic" autoComplete="off" defaultValue={bank?.bic} /></Field>
        <div className="sm:col-span-2">
          <Field label="IBAN" hint="Montré seulement aux clients qui viennent de réserver par virement.">
            <input className="field" name="iban" required autoComplete="off" spellCheck={false} defaultValue={bank?.iban} />
          </Field>
        </div>
        <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
          <button className={primary} disabled={busy}>Enregistrer l’IBAN</button>
          {bank && (
            <button
              type="button"
              className={secondary}
              disabled={busy}
              onClick={() => window.confirm("Ne plus proposer le virement ? L’IBAN sera effacé.") && onSave(undefined)}
            >
              Ne plus proposer le virement
            </button>
          )}
          <StatusLine status={status} />
        </div>
      </form>
      <p className="mt-4 text-sm">
        Les dates sont retenues 5 jours. Quand le virement arrive, ouvrez la réservation et cliquez sur « Acompte reçu ».
      </p>
    </Panel>
  );
}
