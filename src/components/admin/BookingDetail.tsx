"use client";
import { useState } from "react";
import type { AdminAction } from "@/lib/bookings";
import type { Booking } from "@/lib/data-types";
import { Badge, Field, Modal, StatusLine, api, formatDate, formatMoney, primary, secondary, useAction } from "./ui";

const providers = { stripe: "Stripe", paypal: "PayPal", revolut: "Revolut", transfer: "virement", manual: "hors ligne" };

export default function BookingDetail({
  booking: initial,
  onClose,
  onChange,
}: {
  booking: Booking;
  onClose: () => void;
  onChange: () => void;
}) {
  const [b, setB] = useState(initial);
  const [note, setNote] = useState(initial.adminNote ?? "");
  const { status, run, busy } = useAction();
  const money = (n: number) => formatMoney(n, b.currency);

  async function act(action: AdminAction, question?: string) {
    if (question && !window.confirm(question)) return;
    const updated = await run(() => api<Booking>("/api/admin/bookings", "PATCH", { id: b.id, action, note }));
    if (updated) {
      setB(updated);
      onChange();
    }
  }

  const awaitingTransfer = b.paymentProvider === "transfer" && b.paymentStatus === "pending" && b.status !== "confirmed";
  const deposit =
    b.paymentStatus === "paid"
      ? `reçu${b.paymentProvider ? ` (${providers[b.paymentProvider]})` : ""}`
      : b.paymentStatus === "refunded"
        ? "remboursé"
        : "à recevoir";

  return (
    <Modal title={b.customerName} onClose={onClose}>
      <div className="mb-5"><Badge booking={b} /></div>
      {b.needsReview && (
        <p className="mb-5 rounded-xl border border-error p-4 text-error">
          Ce client a payé son acompte alors que les dates n’étaient plus retenues. Confirmez si elles sont libres, sinon
          remboursez-le.
        </p>
      )}
      <dl className="mb-6 divide-y divide-ink/20 border-y border-ink/20">
        <Line k="Séjour" v={b.listingName} />
        <Line k="Dates" v={`${formatDate(b.checkIn)} au ${formatDate(b.checkOut)} (${b.nights} nuit${b.nights > 1 ? "s" : ""})`} />
        <Line k="Voyageurs" v={b.guests} />
        <Line k="Email" v={b.customerEmail ? <a className="underline" href={`mailto:${b.customerEmail}`}>{b.customerEmail}</a> : "-"} />
        <Line k="Téléphone" v={b.customerPhone ? <a className="underline" href={`tel:${b.customerPhone.replace(/[^+\d]/g, "")}`}>{b.customerPhone}</a> : "-"} />
        <Line k="Total" v={money(b.totalAmount)} />
        <Line k="Acompte 30 %" v={`${money(b.depositAmount)}, ${deposit}`} />
        {awaitingTransfer && b.status === "pending" && b.holdExpiresAt && <Line k="Dates retenues jusqu’au" v={formatDate(b.holdExpiresAt.slice(0, 10))} />}
        <Line k="Solde sur place" v={`${money(b.balanceAmount)}, ${b.balancePaid ? "réglé" : "à régler"}`} />
        <Line k="Référence" v={b.id.slice(0, 8).toUpperCase()} />
        {b.message && <Line k="Message" v={<span className="whitespace-pre-wrap">{b.message}</span>} />}
      </dl>

      <div className="mb-6 flex flex-wrap gap-2 text-sm">
        {awaitingTransfer && (
          <button
            className={primary}
            disabled={busy}
            onClick={() => act("depositPaid", `Le virement de ${money(b.depositAmount)} est bien arrivé sur le compte ? La réservation sera confirmée et le client prévenu par email.`)}
          >
            Acompte reçu
          </button>
        )}
        {b.status !== "confirmed" && b.paymentStatus !== "refunded" && !awaitingTransfer && (
          <button className={primary} disabled={busy} onClick={() => act("confirm")}>Confirmer</button>
        )}
        {b.paymentStatus === "pending" && b.status === "confirmed" && (
          <button className={primary} disabled={busy} onClick={() => act("depositPaid")}>Acompte reçu</button>
        )}
        {b.status === "confirmed" && (
          <button className={secondary} disabled={busy} onClick={() => act(b.balancePaid ? "balanceUnpaid" : "balancePaid")}>
            {b.balancePaid ? "Solde non réglé" : "Solde réglé"}
          </button>
        )}
        {b.paymentStatus === "paid" && (b.status === "cancelled" || b.needsReview) && (
          <button
            className={secondary}
            disabled={busy}
            onClick={() => act("refunded", "Ceci note seulement le remboursement. L’avez-vous bien fait depuis votre compte de paiement ?")}
          >
            Noter comme remboursé
          </button>
        )}
        {b.status !== "cancelled" && (
          <button
            className={`${secondary} border-error text-error hover:bg-error`}
            disabled={busy}
            onClick={() => act("cancel", "Annuler cette réservation et libérer les dates ? Le client n’est pas prévenu ni remboursé automatiquement.")}
          >
            Annuler la réservation
          </button>
        )}
      </div>

      <Field label="Note privée">
        <textarea className="field" rows={3} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} />
      </Field>
      <div className="mt-3 flex items-center gap-4">
        <button className={`${secondary} text-sm`} disabled={busy} onClick={() => act("note")}>Enregistrer la note</button>
        <StatusLine status={status} />
      </div>
    </Modal>
  );
}

function Line({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-6 py-2.5">
      <dt className="shrink-0">{k}</dt>
      <dd className="min-w-0 break-words text-right font-medium">{v}</dd>
    </div>
  );
}
