import { describe, expect, test } from "vitest";
import { isAvailable, type Occupancy } from "./availability";

const now = new Date("2030-01-01T12:00:00Z");
const listings: Occupancy["listings"] = [
  ...["r1", "r2", "r3", "r4"].map((id) => ({ id, type: "room" as const })),
  { id: "house", type: "whole-house" },
];
const stay = (listingId: string, extra = {}): Occupancy["bookings"][number] => ({
  id: listingId, listingId, checkIn: "2030-06-10", checkOut: "2030-06-13", status: "confirmed", ...extra,
});
const free = (id: string, bookings: Occupancy["bookings"], from = "2030-06-10", to = "2030-06-13", blocked: Occupancy["blocked"] = []) =>
  isAvailable(id, from, to, { bookings, blocked, listings }, now);

describe("disponibilités", () => {
  test("une chambre réservée ferme cette chambre et la maison, pas les autres", () => {
    expect(free("r1", [stay("r1")])).toBe(false);
    expect(free("house", [stay("r1")])).toBe(false);
    expect(free("r2", [stay("r1")])).toBe(true);
  });
  test("la maison réservée ferme toutes les chambres", () => {
    expect(free("r3", [stay("house")])).toBe(false);
  });
  test("arrivée possible le jour d'un départ", () => {
    expect(free("r1", [stay("r1")], "2030-06-13", "2030-06-15")).toBe(true);
    expect(free("r1", [stay("r1")], "2030-06-08", "2030-06-10")).toBe(true);
  });
  test("la dernière chambre reste à la propriétaire", () => {
    expect(free("r3", [stay("r1"), stay("r2")])).toBe(true);
    expect(free("r4", [stay("r1"), stay("r2"), stay("r3")])).toBe(false);
  });
  test("un paiement en attente ne retient les dates que jusqu'à son expiration", () => {
    expect(free("r1", [stay("r1", { status: "pending", holdExpiresAt: "2030-01-01T12:10:00.000Z" })])).toBe(false);
    expect(free("r1", [stay("r1", { status: "pending", holdExpiresAt: "2030-01-01T11:50:00.000Z" })])).toBe(true);
    expect(free("r1", [stay("r1", { status: "cancelled" })])).toBe(true);
  });
  test("un blocage sans chambre ferme tout", () => {
    const blocked = [{ id: "b", start: "2030-06-11", end: "2030-06-12" }];
    expect(free("r2", [], undefined, undefined, blocked)).toBe(false);
    expect(free("house", [], undefined, undefined, blocked)).toBe(false);
  });
});
