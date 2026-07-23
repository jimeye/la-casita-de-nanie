import "server-only";
import { getBookings, updateBooking } from "./data";
import { sendCustomerConfirmationEmail, sendAdminNotificationEmail } from "./email";
import type { PaymentProvider } from "./data-types";

export async function markBookingPaid(bookingId: string, provider: PaymentProvider, reference: string) {
  const bookings = await getBookings();
  const booking = bookings.find((b) => b.id === bookingId);
  if (!booking) return null;
  if (booking.paymentStatus === "paid") return booking;

  const updated = await updateBooking(bookingId, {
    status: "confirmed",
    paymentStatus: "paid",
    paymentProvider: provider,
    paymentReference: reference,
  });

  if (updated) {
    await Promise.all([
      sendCustomerConfirmationEmail(updated),
      sendAdminNotificationEmail(updated),
    ]);
  }

  return updated;
}
