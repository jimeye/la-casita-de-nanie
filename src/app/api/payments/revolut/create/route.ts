import { updateBooking } from "@/lib/data";
import { paymentRoute } from "@/lib/payment-route";
import { createRevolutOrder, getRevolutMode } from "@/lib/payments/revolut";

export const POST = paymentRoute("revolut", async (booking) => {
  const { orderId, publicId } = await createRevolutOrder(booking);
  await updateBooking(booking.id, { paymentProvider: "revolut", paymentReference: orderId });
  return { publicId, orderId, mode: getRevolutMode() };
});
