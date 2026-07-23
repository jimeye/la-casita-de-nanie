import "server-only";
import { Resend } from "resend";
import type { Booking } from "./data-types";
import { generateCustomerEmailHtml, generateAdminEmailHtml } from "./email-templates";

const fromEmail = process.env.RESEND_FROM_EMAIL || "reservations@lacasitadenanie.com";
const adminEmail = process.env.ADMIN_EMAIL || fromEmail;
const villaName = "La Casita de Nanie";

function getResend() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

export async function sendCustomerConfirmationEmail(booking: Booking) {
  try {
    const resend = getResend();
    if (!resend) {
      console.warn("[email] RESEND_API_KEY not configured, skipping email send");
      return { success: false, error: "RESEND_API_KEY not configured" };
    }
    const html = generateCustomerEmailHtml(booking, villaName);
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: booking.customerEmail,
      subject: `Confirmation de réservation - ${villaName}`,
      html,
    });
    if (error) {
      console.error("[email] Error sending customer confirmation:", error);
      return { success: false, error: error.message };
    }
    console.log("[email] Customer confirmation sent:", data?.id);
    return { success: true };
  } catch (error) {
    console.error("[email] Exception sending customer confirmation:", error);
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}

export async function sendAdminNotificationEmail(booking: Booking) {
  try {
    const resend = getResend();
    if (!resend) {
      console.warn("[email] RESEND_API_KEY not configured, skipping email send");
      return { success: false, error: "RESEND_API_KEY not configured" };
    }
    const html = generateAdminEmailHtml(booking);
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: adminEmail,
      subject: `🏝️ Nouvelle réservation - ${booking.totalAmount.toFixed(2)} ${booking.currency}`,
      html,
    });
    if (error) {
      console.error("[email] Error sending admin notification:", error);
      return { success: false, error: error.message };
    }
    console.log("[email] Admin notification sent:", data?.id);
    return { success: true };
  } catch (error) {
    console.error("[email] Exception sending admin notification:", error);
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}
