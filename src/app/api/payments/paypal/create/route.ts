import { updateBooking } from "@/lib/data";
import { paymentRoute } from "@/lib/payment-route";
import { createPaypalOrder } from "@/lib/payments/paypal";

export const POST = paymentRoute("paypal", async (booking, siteUrl) => {
  const { orderId, approveUrl } = await createPaypalOrder(booking, siteUrl);
  if (!approveUrl) throw new Error("Lien PayPal absent");
  await updateBooking(booking.id, { paymentProvider: "paypal", paymentReference: orderId });
  return { url: approveUrl };
});
