import { updateBooking } from "@/lib/data";
import { paymentRoute } from "@/lib/payment-route";
import { createStripeCheckoutSession } from "@/lib/payments/stripe";

export const POST = paymentRoute("stripe", async (booking, siteUrl) => {
  const { url, reference } = await createStripeCheckoutSession(booking, siteUrl);
  await updateBooking(booking.id, { paymentProvider: "stripe", paymentReference: reference });
  return { url };
});
