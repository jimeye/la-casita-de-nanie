import type { Booking } from "./data-types";

function formatDate(iso: string) {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function generateCustomerEmailHtml(booking: Booking, villaName: string) {
  return `
  <div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto; color: #2b2622;">
    <div style="background:#c1652f; padding: 32px; text-align:center;">
      <h1 style="color:#fff; margin:0; font-size: 22px; letter-spacing: 1px;">${villaName}</h1>
    </div>
    <div style="padding: 32px; background:#fbf6ef;">
      <h2 style="font-size:20px;">Merci pour votre réservation, ${booking.customerName} !</h2>
      <p>Votre demande de réservation a bien été enregistrée. Voici le récapitulatif :</p>
      <table style="width:100%; border-collapse: collapse; margin: 16px 0;">
        <tr><td style="padding:6px 0;">Hébergement</td><td style="text-align:right; font-weight:bold;">${booking.listingName}</td></tr>
        <tr><td style="padding:6px 0;">Arrivée</td><td style="text-align:right; font-weight:bold;">${formatDate(booking.checkIn)}</td></tr>
        <tr><td style="padding:6px 0;">Départ</td><td style="text-align:right; font-weight:bold;">${formatDate(booking.checkOut)}</td></tr>
        <tr><td style="padding:6px 0;">Voyageurs</td><td style="text-align:right; font-weight:bold;">${booking.guests}</td></tr>
        <tr><td style="padding:6px 0;">Nuits</td><td style="text-align:right; font-weight:bold;">${booking.nights}</td></tr>
        <tr><td style="padding:6px 0;">Total du séjour</td><td style="text-align:right; font-weight:bold;">${booking.totalAmount.toFixed(2)} ${booking.currency}</td></tr>
        <tr><td style="padding:6px 0;">Acompte réglé</td><td style="text-align:right; font-weight:bold; color:#c1652f;">${booking.depositAmount.toFixed(2)} ${booking.currency}</td></tr>
      </table>
      <p>Le solde sera à régler directement sur place. Nous avons hâte de vous accueillir !</p>
    </div>
  </div>`;
}

export function generateAdminEmailHtml(booking: Booking) {
  return `
  <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color:#2b2622;">
    <h2>🏝️ Nouvelle réservation</h2>
    <table style="width:100%; border-collapse: collapse;">
      <tr><td>Hébergement</td><td><b>${booking.listingName}</b></td></tr>
      <tr><td>Client</td><td><b>${booking.customerName}</b></td></tr>
      <tr><td>Email</td><td>${booking.customerEmail}</td></tr>
      <tr><td>Téléphone</td><td>${booking.customerPhone}</td></tr>
      <tr><td>Arrivée</td><td>${formatDate(booking.checkIn)}</td></tr>
      <tr><td>Départ</td><td>${formatDate(booking.checkOut)}</td></tr>
      <tr><td>Voyageurs</td><td>${booking.guests}</td></tr>
      <tr><td>Total</td><td>${booking.totalAmount.toFixed(2)} ${booking.currency}</td></tr>
      <tr><td>Acompte payé</td><td>${booking.depositAmount.toFixed(2)} ${booking.currency} (${booking.paymentProvider})</td></tr>
      <tr><td>Message</td><td>${booking.message || "—"}</td></tr>
    </table>
  </div>`;
}
