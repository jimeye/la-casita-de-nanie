import type { Booking } from "./data-types";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const text = {
  fr: { subject: "Votre réservation est confirmée", hello: "Merci", intro: "Votre acompte est bien reçu et vos dates sont réservées.", stay: "Séjour", arrival: "Arrivée", departure: "Départ", guests: "Voyageurs", total: "Total du séjour", deposit: "Acompte réglé (30 %)", balance: "Solde à régler sur place", ref: "Référence", outro: "Une question ? Répondez simplement à cet email." },
  en: { subject: "Your booking is confirmed", hello: "Thank you", intro: "We have received your deposit and your dates are booked.", stay: "Stay", arrival: "Check-in", departure: "Check-out", guests: "Guests", total: "Stay total", deposit: "Deposit paid (30%)", balance: "Balance due on arrival", ref: "Reference", outro: "Any questions? Simply reply to this email." },
  es: { subject: "Tu reserva está confirmada", hello: "Gracias", intro: "Hemos recibido tu depósito y tus fechas están reservadas.", stay: "Estancia", arrival: "Llegada", departure: "Salida", guests: "Huéspedes", total: "Total de la estancia", deposit: "Depósito pagado (30 %)", balance: "Saldo a pagar en el destino", ref: "Referencia", outro: "¿Alguna pregunta? Responde a este correo." },
};

const date = (iso: string, locale: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString(locale, { dateStyle: "long", timeZone: "UTC" });
const money = (n: number, currency: string, locale: string) =>
  new Intl.NumberFormat(locale, { style: "currency", currency }).format(n);

function layout(title: string, intro: string, rows: [string, string][], outro = "") {
  const lines = rows
    .map(([k, v]) => `<tr><td style="padding:10px 0;border-bottom:1px solid #cfcabc">${k}</td><td style="padding:10px 0;border-bottom:1px solid #cfcabc;text-align:right;font-weight:600">${esc(v)}</td></tr>`)
    .join("");
  return `<div style="background:#e8e4d9;padding:32px 16px;font-family:Arial,sans-serif;color:#0f0f0f">
  <div style="max-width:560px;margin:0 auto">
    <p style="font-size:32px;font-weight:700;letter-spacing:-1px;margin:0 0 32px">casita.</p>
    <h1 style="font-size:24px;font-weight:400;margin:0 0 12px">${title}</h1>
    <p style="line-height:1.6">${intro}</p>
    <table style="width:100%;border-collapse:collapse;margin:20px 0">${lines}</table>
    <p style="line-height:1.6">${outro}</p>
  </div>
</div>`;
}

export function customerEmail(b: Booking) {
  const t = text[b.locale];
  return {
    subject: `${t.subject} - La Casita de Nanie`,
    html: layout(
      `${t.hello}, ${esc(b.customerName)}`,
      t.intro,
      [
        [t.stay, b.listingName],
        [t.arrival, date(b.checkIn, b.locale)],
        [t.departure, date(b.checkOut, b.locale)],
        [t.guests, String(b.guests)],
        [t.total, money(b.totalAmount, b.currency, b.locale)],
        [t.deposit, money(b.depositAmount, b.currency, b.locale)],
        [t.balance, money(b.balanceAmount, b.currency, b.locale)],
        [t.ref, b.id.slice(0, 8).toUpperCase()],
      ],
      t.outro
    ),
  };
}

export function adminEmail(b: Booking) {
  return {
    subject: b.needsReview
      ? `À VÉRIFIER : acompte reçu, dates plus libres - ${b.customerName}`
      : `Nouvelle réservation - ${b.listingName}, ${b.checkIn}`,
    html: layout(
      b.needsReview ? "Paiement à vérifier" : "Nouvelle réservation",
      b.needsReview
        ? "Ce client a payé son acompte alors que les dates n’étaient plus libres. Proposez-lui d’autres dates ou remboursez-le depuis votre compte de paiement."
        : "L’acompte est encaissé et les dates sont bloquées.",
      [
        ["Séjour", b.listingName],
        ["Client", b.customerName],
        ["Email", b.customerEmail],
        ["Téléphone", b.customerPhone],
        ["Arrivée", date(b.checkIn, "fr")],
        ["Départ", date(b.checkOut, "fr")],
        ["Voyageurs", String(b.guests)],
        ["Total", money(b.totalAmount, b.currency, "fr")],
        ["Acompte", `${money(b.depositAmount, b.currency, "fr")} (${b.paymentProvider})`],
        ["Solde sur place", money(b.balanceAmount, b.currency, "fr")],
        ["Message", b.message || "-"],
      ]
    ),
  };
}
