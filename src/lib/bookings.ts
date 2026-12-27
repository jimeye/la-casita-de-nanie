import "server-only";
import { randomUUID } from "crypto";
import type { PoolClient } from "pg";
import { isAvailable, type Occupancy } from "./availability";
import {
  getBlockedRanges,
  getBooking,
  getBookings,
  getListings,
  getVilla,
  insertBooking,
  updateBooking,
} from "./data";
import type { Booking, PaymentProvider } from "./data-types";
import { addDays, isBeforeToday, isRealDate, nightsBetween } from "./date-utils";
import { locked } from "./db";
import { sendAdminNotificationEmail, sendCustomerConfirmationEmail } from "./email";
import { cancelRevolutOrder } from "./payments/revolut";
import { expireStripeSession } from "./payments/stripe";
import { quote, toCents } from "./pricing";

/** Durée pendant laquelle les dates sont retenues, un peu plus longue que la session de paiement. */
export const HOLD_MINUTES = 40;
/** Un virement met un à trois jours ouvrés à arriver, plus un week-end. */
export const TRANSFER_HOLD_DAYS = 5;
const MAX_NIGHTS = 90;
const MAX_HOLDS_PER_EMAIL = 2;

export type BookingErrorCode = "invalidDates" | "notFound" | "minNights" | "capacity" | "unavailable" | "tooMany";

export class BookingError extends Error {
  constructor(public code: BookingErrorCode) {
    super(code);
  }
}

export async function occupancy(client?: PoolClient): Promise<Occupancy> {
  // Séquentiel : une connexion en transaction ne traite qu'une requête à la fois
  const bookings = await getBookings(client);
  const blocked = await getBlockedRanges(client);
  const listings = await getListings(client);
  return { bookings, blocked, listings };
}

/** Au plus tard la veille de l'arrivée : on n'attend pas un acompte une fois le séjour commencé. */
export function transferDeadline(checkIn: string, now: Date) {
  const deadline = addDays(now, TRANSFER_HOLD_DAYS).toISOString();
  const arrival = `${checkIn}T00:00:00.000Z`;
  return deadline < arrival ? deadline : arrival;
}

export type NewBooking = Pick<
  Booking,
  "listingId" | "checkIn" | "checkOut" | "guests" | "customerName" | "customerEmail" | "customerPhone" | "message" | "locale"
>;

export async function createBooking(input: NewBooking, admin?: { depositPaid: boolean; adminNote?: string }, byTransfer = false) {
  const { checkIn, checkOut } = input;
  if (!isRealDate(checkIn) || !isRealDate(checkOut)) throw new BookingError("invalidDates");
  const nights = nightsBetween(checkIn, checkOut);
  if (nights <= 0 || nights > MAX_NIGHTS || (!admin && isBeforeToday(checkIn))) throw new BookingError("invalidDates");
  const { currency } = await getVilla();

  return locked(async (client) => {
    const data = await occupancy(client);
    const listing = (await getListings(client)).find((l) => l.id === input.listingId);
    if (!listing) throw new BookingError("notFound");
    if (!admin && nights < listing.minNights) throw new BookingError("minNights");
    if (input.guests > listing.capacity) throw new BookingError("capacity");
    if (!isAvailable(listing.id, checkIn, checkOut, data)) throw new BookingError("unavailable");

    const now = new Date();
    if (!admin) {
      const email = input.customerEmail.toLowerCase();
      const holds = (await getBookings(client)).filter(
        (b) => b.status === "pending" && b.customerEmail.toLowerCase() === email && (b.holdExpiresAt ?? "") > now.toISOString()
      );
      if (holds.length >= MAX_HOLDS_PER_EMAIL) throw new BookingError("tooMany");
    }

    const price = quote(listing, nights);
    const booking: Booking = {
      ...input,
      id: randomUUID(),
      listingName: listing.name[input.locale],
      nights,
      pricePerNight: listing.pricePerNight,
      cleaningFee: listing.cleaningFee,
      totalAmount: price.total,
      depositAmount: price.deposit,
      balanceAmount: price.balance,
      balancePaid: false,
      currency,
      createdAt: now.toISOString(),
      ...(admin
        ? {
            status: "confirmed",
            paymentStatus: admin.depositPaid ? "paid" : "pending",
            paymentProvider: "manual",
            source: "admin",
            adminNote: admin.adminNote,
          }
        : {
            status: "pending",
            paymentStatus: "pending",
            source: "online",
            ...(byTransfer && { paymentProvider: "transfer" as const }),
            holdExpiresAt: byTransfer
              ? transferDeadline(checkIn, now)
              : new Date(now.getTime() + HOLD_MINUTES * 60_000).toISOString(),
          }),
    };
    return insertBooking(booking, client);
  });
}

/** Réservation qu'on peut encore payer en ligne : en attente, et dates toujours retenues. */
export async function getPayableBooking(id: string) {
  const booking = await getBooking(id);
  if (!booking || booking.status !== "pending" || booking.paymentStatus !== "pending" || booking.paymentProvider === "transfer") return null;
  return (booking.holdExpiresAt ?? "") > new Date().toISOString() ? booking : null;
}

export type Payment = { provider: PaymentProvider; reference: string; amountCents: number; currency: string };

/**
 * Enregistre un paiement déjà vérifié auprès du prestataire. Sans effet s'il l'est déjà
 * (le retour du client et le webhook arrivent tous les deux).
 */
export async function markBookingPaid(id: string, payment: Payment): Promise<Booking | null> {
  const { booking, isNew } = await locked(async (client) => {
    const current = await getBooking(id, client);
    if (!current || current.paymentStatus !== "pending") return { booking: current, isNew: false };

    const rightAmount =
      payment.amountCents === toCents(current.depositAmount) &&
      payment.currency.toUpperCase() === current.currency.toUpperCase();
    if (!rightAmount) {
      console.error("[booking] Montant payé inattendu", id, payment);
      return { booking: current, isNew: false };
    }

    const data = await occupancy(client);
    const free = isAvailable(current.listingId, current.checkIn, current.checkOut, {
      ...data,
      bookings: data.bookings.filter((b) => b.id !== id),
    });
    const ok = current.status === "confirmed" || (current.status === "pending" && free);
    const updated = await updateBooking(
      id,
      {
        paymentStatus: "paid",
        paymentProvider: payment.provider,
        paymentReference: payment.reference,
        ...(ok ? { status: "confirmed" as const } : { needsReview: true }),
      },
      client
    );
    return { booking: updated, isNew: true };
  });

  if (booking && isNew) {
    await Promise.all([
      booking.needsReview ? null : sendCustomerConfirmationEmail(booking),
      sendAdminNotificationEmail(booking),
    ]);
  }
  return booking;
}

/** Paiement abandonné : libère les dates, sauf si le prestataire peut encore encaisser. */
export async function releaseHold(id: string) {
  const booking = await getPayableBooking(id);
  if (!booking) return;
  try {
    if (booking.paymentReference && booking.paymentProvider === "stripe") await expireStripeSession(booking.paymentReference);
    if (booking.paymentReference && booking.paymentProvider === "revolut") await cancelRevolutOrder(booking.paymentReference);
  } catch (error) {
    console.error("[booking] Paiement encore ouvert, dates conservées", error);
    return;
  }
  await locked(async (client) => {
    const current = await getBooking(id, client);
    if (current?.status === "pending" && current.paymentStatus === "pending") {
      await updateBooking(id, { status: "cancelled" }, client);
    }
  });
}

export type AdminAction = "confirm" | "cancel" | "depositPaid" | "refunded" | "balancePaid" | "balanceUnpaid" | "note";

export async function adminUpdateBooking(id: string, action: AdminAction, note?: string) {
  const { booking, justConfirmed } = await locked(async (client) => {
    const booking = await getBooking(id, client);
    if (!booking) throw new BookingError("notFound");
    const confirms = booking.status !== "confirmed" && (action === "confirm" || action === "depositPaid");
    if (confirms) {
      const data = await occupancy(client);
      const others = { ...data, bookings: data.bookings.filter((b) => b.id !== id) };
      if (!isAvailable(booking.listingId, booking.checkIn, booking.checkOut, others)) throw new BookingError("unavailable");
    }
    const patch: Record<AdminAction, Partial<Booking>> = {
      confirm: { status: "confirmed", needsReview: false },
      cancel: { status: "cancelled", needsReview: false },
      depositPaid: {
        status: "confirmed",
        paymentStatus: "paid",
        paymentProvider: booking.paymentProvider === "transfer" ? "transfer" : "manual",
      },
      refunded: { paymentStatus: "refunded", needsReview: false },
      balancePaid: { balancePaid: true },
      balanceUnpaid: { balancePaid: false },
      note: { adminNote: note ?? "" },
    };
    const updated = await updateBooking(id, patch[action], client);
    return { booking: updated, justConfirmed: confirms && action === "depositPaid" };
  });
  if (booking && justConfirmed && booking.customerEmail) await sendCustomerConfirmationEmail(booking);
  return booking;
}
