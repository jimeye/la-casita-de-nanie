import type { TextSection } from "@/components/TextPage";
import type { VillaData } from "./data-types";
import type { Locale } from "./i18n/locales";
import { realPhone, todo } from "./todo";

const HOST = "Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, USA — vercel.com";

export function legalSections(locale: Locale, villa: VillaData): TextSection[] {
  const t = (what: string) => todo(locale, what);
  const phone = realPhone(villa.contactPhone);
  return {
    fr: [
      { title: "Éditeur du site", lines: [`${villa.name}, ${villa.address}`, t("nom ou raison sociale de l’éditeur"), t("adresse postale complète"), t("numéro fiscal (NIF/CIF)"), `Email : ${villa.contactEmail}`, `Téléphone : ${phone ?? t("numéro de téléphone")}`] },
      { title: "Location touristique", lines: [t("numéro d’enregistrement ou de licence touristique")] },
      { title: "Hébergement", lines: [HOST] },
      { title: "Conditions de réservation", lines: ["Les réservations effectuées sur ce site sont soumises au paiement en ligne d’un acompte de 30 % du total du séjour. Le solde est réglé directement sur place.", t("conditions d’annulation")] },
    ],
    en: [
      { title: "Website publisher", lines: [`${villa.name}, ${villa.address}`, t("publisher’s name or company name"), t("full postal address"), t("tax number (NIF/CIF)"), `Email: ${villa.contactEmail}`, `Phone: ${phone ?? t("phone number")}`] },
      { title: "Holiday rental", lines: [t("tourist registration or licence number")] },
      { title: "Hosting", lines: [HOST] },
      { title: "Booking terms", lines: ["Bookings made on this website require an online deposit of 30% of the stay total. The balance is paid directly on arrival.", t("cancellation terms")] },
    ],
    es: [
      { title: "Titular del sitio", lines: [`${villa.name}, ${villa.address}`, t("nombre o razón social del titular"), t("dirección postal completa"), t("NIF/CIF"), `Correo: ${villa.contactEmail}`, `Teléfono: ${phone ?? t("número de teléfono")}`] },
      { title: "Alquiler turístico", lines: [t("número de registro o licencia turística")] },
      { title: "Alojamiento web", lines: [HOST] },
      { title: "Condiciones de reserva", lines: ["Las reservas realizadas en este sitio requieren el pago en línea de un depósito del 30 % del total de la estancia. El saldo se paga directamente en el destino.", t("condiciones de cancelación")] },
    ],
  }[locale];
}

export function privacySections(locale: Locale, villa: VillaData): TextSection[] {
  const t = (what: string) => todo(locale, what);
  return {
    fr: [
      { title: "Données collectées", lines: ["Lors d’une réservation : nom, email, téléphone, dates, nombre de voyageurs et message éventuel.", "Via le formulaire de contact : nom, email, téléphone si vous l’indiquez, et message."] },
      { title: "Utilisation", lines: ["Ces données servent uniquement à gérer votre réservation et à répondre à vos demandes."] },
      { title: "Prestataires", lines: ["Le site est hébergé par Vercel et les réservations sont enregistrées dans une base de données Neon. Les emails sont envoyés par Resend. Les paiements sont traités par Stripe, PayPal ou Revolut : le site n’enregistre aucun numéro de carte.", "La page contact affiche une carte OpenStreetMap, chargée depuis leurs serveurs."] },
      { title: "Cookies", lines: ["Les pages publiques n’utilisent ni cookie publicitaire ni outil de mesure d’audience."] },
      { title: "Durée et droits", lines: [t("durée de conservation des données"), `Vous pouvez demander l’accès à vos données, leur correction ou leur suppression à ${villa.contactEmail}.`] },
    ],
    en: [
      { title: "Data collected", lines: ["When you book: name, email, phone, dates, number of guests and any message.", "Through the contact form: name, email, phone if you provide it, and message."] },
      { title: "How it is used", lines: ["This data is used only to manage your booking and answer your requests."] },
      { title: "Service providers", lines: ["The website is hosted by Vercel and bookings are stored in a Neon database. Emails are sent by Resend. Payments are processed by Stripe, PayPal or Revolut: the website stores no card number.", "The contact page shows an OpenStreetMap map, loaded from their servers."] },
      { title: "Cookies", lines: ["The public pages use no advertising cookies and no audience measurement tool."] },
      { title: "Retention and rights", lines: [t("data retention period"), `You can ask to access, correct or delete your data at ${villa.contactEmail}.`] },
    ],
    es: [
      { title: "Datos recogidos", lines: ["Al reservar: nombre, correo, teléfono, fechas, número de huéspedes y mensaje, si lo hay.", "En el formulario de contacto: nombre, correo, teléfono si lo indicas, y mensaje."] },
      { title: "Uso", lines: ["Estos datos se utilizan únicamente para gestionar tu reserva y responder a tus solicitudes."] },
      { title: "Proveedores", lines: ["El sitio está alojado en Vercel y las reservas se guardan en una base de datos Neon. Los correos se envían con Resend. Los pagos los procesan Stripe, PayPal o Revolut: el sitio no guarda ningún número de tarjeta.", "La página de contacto muestra un mapa de OpenStreetMap, cargado desde sus servidores."] },
      { title: "Cookies", lines: ["Las páginas públicas no utilizan cookies publicitarias ni herramientas de medición de audiencia."] },
      { title: "Conservación y derechos", lines: [t("plazo de conservación de los datos"), `Puedes solicitar el acceso, la corrección o la eliminación de tus datos en ${villa.contactEmail}.`] },
    ],
  }[locale];
}
