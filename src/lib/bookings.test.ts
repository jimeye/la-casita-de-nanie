import { afterAll, beforeEach, describe, expect, test } from "vitest";
import { adminUpdateBooking, createBooking, getPayableBooking, markBookingPaid, type NewBooking } from "./bookings";
import { getBooking, getBookings, updateBooking } from "./data";
import { db, hasDatabase } from "./db";

// Vide la table des réservations : uniquement sur une base dont le nom finit par _test
const usable = hasDatabase() && /_test($|\?)/.test(process.env.DATABASE_URL!);

const input = (extra: Partial<NewBooking> = {}): NewBooking => ({
  listingId: "room-1", checkIn: "2031-06-10", checkOut: "2031-06-13", guests: 2, customerName: "Client Test",
  customerEmail: "client@example.com", customerPhone: "+34600000000", locale: "fr", ...extra,
});
const pay = (amountCents = 14100) => ({ provider: "stripe" as const, reference: "cs_test", amountCents, currency: "eur" });
const expire = (id: string) => updateBooking(id, { holdExpiresAt: "2020-01-01T00:00:00.000Z" });

describe.skipIf(!usable)("réservations (Postgres)", () => {
  beforeEach(async () => void (await (await db()).query("truncate bookings")));
  afterAll(async () => (await db()).end());

  test("dix demandes simultanées sur les mêmes dates : une seule passe", async () => {
    const results = await Promise.allSettled(
      Array.from({ length: 10 }, (_, i) => createBooking(input({ customerEmail: `c${i}@example.com` })))
    );
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(await getBookings()).toHaveLength(1);
  });

  test("le paiement confirme une seule fois, au bon montant", async () => {
    const b = await createBooking(input());
    expect(b.depositAmount).toBe(141);
    expect((await markBookingPaid(b.id, pay(100)))?.status).toBe("pending");
    expect((await markBookingPaid(b.id, pay()))?.status).toBe("confirmed");
    await adminUpdateBooking(b.id, "cancel");
    expect((await markBookingPaid(b.id, pay()))?.status).toBe("cancelled");
  });

  test("dates expirées et reprises : le paiement tardif est à vérifier", async () => {
    const first = await createBooking(input());
    await expire(first.id);
    expect(await getPayableBooking(first.id)).toBeNull();
    const second = await createBooking(input({ customerEmail: "autre@example.com" }));
    await markBookingPaid(second.id, pay());
    const late = await markBookingPaid(first.id, pay());
    expect(late).toMatchObject({ status: "pending", paymentStatus: "paid", needsReview: true });
    await expect(adminUpdateBooking(first.id, "confirm")).rejects.toMatchObject({ code: "unavailable" });
  });

  test("refuse les demandes invalides", async () => {
    const refused = (extra: Partial<NewBooking>, code: string) =>
      expect(createBooking(input(extra))).rejects.toMatchObject({ code });
    await refused({ checkIn: "2020-01-01", checkOut: "2020-01-03" }, "invalidDates");
    await refused({ checkIn: "2031-02-30", checkOut: "2031-03-04" }, "invalidDates");
    await refused({ checkOut: "2031-06-10" }, "invalidDates");
    await refused({ guests: 9 }, "capacity");
    await refused({ listingId: "whole-house", checkOut: "2031-06-11" }, "minNights");
    await refused({ listingId: "inconnu" }, "notFound");
  });

  test("deux retenues au plus par client", async () => {
    await createBooking(input());
    await createBooking(input({ checkIn: "2031-07-01", checkOut: "2031-07-03" }));
    await expect(createBooking(input({ checkIn: "2031-08-01", checkOut: "2031-08-03" }))).rejects.toMatchObject({ code: "tooMany" });
  });

  test("virement : dates retenues 5 jours, confirmées à réception, jamais payables en ligne", async () => {
    const b = await createBooking(input(), undefined, true);
    const days = (Date.parse(b.holdExpiresAt!) - Date.now()) / 864e5;
    expect(days).toBeGreaterThan(4.9);
    expect(days).toBeLessThanOrEqual(5);
    expect(await getPayableBooking(b.id)).toBeNull();
    expect(await adminUpdateBooking(b.id, "depositPaid")).toMatchObject({ status: "confirmed", paymentStatus: "paid", paymentProvider: "transfer" });
  });

  test("virement tardif sur des dates reprises : refusé", async () => {
    const b = await createBooking(input(), undefined, true);
    await expire(b.id);
    await createBooking(input({ customerEmail: "autre@example.com" }), { depositPaid: true });
    await expect(adminUpdateBooking(b.id, "depositPaid")).rejects.toMatchObject({ code: "unavailable" });
  });

  test("saisie admin : confirmée d'emblée, sans double réservation", async () => {
    const b = await createBooking(input(), { depositPaid: false });
    expect(await getBooking(b.id)).toMatchObject({ status: "confirmed", paymentStatus: "pending", source: "admin" });
    await expect(createBooking(input(), { depositPaid: true })).rejects.toMatchObject({ code: "unavailable" });
  });
});
