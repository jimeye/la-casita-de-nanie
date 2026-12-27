import type { BankAccount, Booking } from "./data-types";

export const bookingRef = (b: Booking) => b.id.slice(0, 8).toUpperCase();

const transferText = {
  fr: { subject: "Votre réservation : virement de l’acompte", intro: "Vos dates sont retenues. Pour confirmer, virez l’acompte en indiquant bien la référence.", amount: "Acompte à virer (30 %)", before: "À recevoir avant le", holder: "Titulaire", ref: "Référence du virement", outro: "Vous recevrez un email dès que le virement est arrivé. Passé ce délai, les dates sont de nouveau libres." },
  en: { subject: "Your booking: deposit by bank transfer", intro: "Your dates are held. To confirm, transfer the deposit and include the reference.", amount: "Deposit to transfer (30%)", before: "To be received before", holder: "Account holder", ref: "Transfer reference", outro: "You will receive an email once the transfer has arrived. After this deadline, the dates are released." },
  es: { subject: "Tu reserva: transferencia del depósito", intro: "Tus fechas están retenidas. Para confirmar, transfiere el depósito indicando la referencia.", amount: "Depósito a transferir (30 %)", before: "A recibir antes del", holder: "Titular", ref: "Referencia de la transferencia", outro: "Recibirás un correo cuando llegue la transferencia. Pasado este plazo, las fechas quedan libres." },
};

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
        [t.ref, bookingRef(b)],
      ],
      t.outro
    ),
  };
}

/** Lignes affichées au client pour son virement, dans l'email et sur le site. */
export function transferRows(b: Booking, bank: BankAccount): [string, string][] {
  const t = transferText[b.locale];
  return [
    [t.amount, money(b.depositAmount, b.currency, b.locale)],
    [t.holder, bank.holder],
    ["IBAN", bank.iban],
    ...(bank.bic ? [["BIC", bank.bic] as [string, string]] : []),
    [t.ref, bookingRef(b)],
    [t.before, date(b.holdExpiresAt!.slice(0, 10), b.locale)],
  ];
}

export function transferEmail(b: Booking, bank: BankAccount) {
  const t = transferText[b.locale];
  const s = text[b.locale];
  return {
    subject: `${t.subject} - La Casita de Nanie`,
    html: layout(
      `${s.hello}, ${esc(b.customerName)}`,
      t.intro,
      [
        ...transferRows(b, bank),
        [s.stay, b.listingName],
        [s.arrival, date(b.checkIn, b.locale)],
        [s.departure, date(b.checkOut, b.locale)],
        [s.total, money(b.totalAmount, b.currency, b.locale)],
        [s.balance, money(b.balanceAmount, b.currency, b.locale)],
      ],
      t.outro
    ),
  };
}

export function adminEmail(b: Booking) {
  const waiting = b.paymentProvider === "transfer" && b.paymentStatus === "pending";
  return {
    subject: b.needsReview
      ? `À VÉRIFIER : acompte reçu, dates plus libres - ${b.customerName}`
      : `${waiting ? "Virement attendu" : "Nouvelle réservation"} - ${b.listingName}, ${b.checkIn}`,
    html: layout(
      b.needsReview ? "Paiement à vérifier" : waiting ? "Réservation en attente du virement" : "Nouvelle réservation",
      b.needsReview
        ? "Ce client a payé son acompte alors que les dates n’étaient plus libres. Proposez-lui d’autres dates ou remboursez-le depuis votre compte de paiement."
        : waiting
          ? "Quand le virement arrive sur votre compte, ouvrez cette réservation dans l’admin et cliquez sur « Acompte reçu » : le client reçoit alors sa confirmation."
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
        ["Acompte", `${money(b.depositAmount, b.currency, "fr")} ${waiting ? "à recevoir par virement" : `(${b.paymentProvider})`}`],
        ["Référence", bookingRef(b)],
        ["Solde sur place", money(b.balanceAmount, b.currency, "fr")],
        ["Message", b.message || "-"],
      ]
    ),
  };
}
