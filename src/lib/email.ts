import "server-only";
import { Resend } from "resend";
import type { BankAccount, Booking } from "./data-types";
import { adminEmail as adminTemplate, customerEmail, transferEmail } from "./email-templates";

const fromEmail = process.env.RESEND_FROM_EMAIL || "reservations@lacasitadenanie.com";
/** Une ou plusieurs adresses, séparées par des virgules. Les réponses des clients vont à la première. */
export const parseRecipients = (value = "") => value.split(",").map((a) => a.trim()).filter(Boolean);
const configured = parseRecipients(process.env.ADMIN_EMAIL);
const adminEmails = configured.length ? configured : [fromEmail];

/** Sans emails, ni le client ni la propriétaire ne seraient prévenus d'une réservation. */
export const isEmailEnabled = () => Boolean(process.env.RESEND_API_KEY && configured.length);

type Mail = { to: string | string[]; replyTo: string; subject: string; html?: string; text?: string };

/** N'échoue jamais : un email non parti ne doit pas annuler une réservation payée. */
async function send({ html, text = "", ...mail }: Mail): Promise<{ success: boolean }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("[email] RESEND_API_KEY absente, email non envoyé :", mail.subject);
    return { success: false };
  }
  try {
    const from = `La Casita de Nanie <${fromEmail}>`;
    const { error } = await new Resend(apiKey).emails.send(html ? { from, ...mail, html } : { from, ...mail, text });
    if (error) console.error("[email]", error);
    return { success: !error };
  } catch (error) {
    console.error("[email]", error);
    return { success: false };
  }
}

export const sendCustomerConfirmationEmail = (b: Booking) =>
  send({ to: b.customerEmail, replyTo: adminEmails[0], ...customerEmail(b) });

export const sendAdminNotificationEmail = (b: Booking) =>
  send({ to: adminEmails, replyTo: b.customerEmail, ...adminTemplate(b) });

export const sendTransferEmails = (b: Booking, bank: BankAccount) =>
  Promise.all([
    send({ to: b.customerEmail, replyTo: adminEmails[0], ...transferEmail(b, bank) }),
    sendAdminNotificationEmail(b),
  ]);

export const sendContactEmail = (msg: { name: string; email: string; phone?: string; message: string }) =>
  send({
    to: adminEmails,
    replyTo: msg.email,
    subject: `Message du site - ${msg.name.replace(/[\r\n]+/g, " ")}`,
    text: `Nom : ${msg.name}\nEmail : ${msg.email}\nTéléphone : ${msg.phone || "-"}\n\n${msg.message}`,
  });
