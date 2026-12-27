import { expect, test } from "vitest";
import { quote } from "./pricing";

test("30 % d'acompte sur le total, ménage compris", () => {
  expect(quote({ pricePerNight: 150, cleaningFee: 20 }, 3)).toEqual({ total: 470, deposit: 141, balance: 329 });
  expect(quote({ pricePerNight: 700, cleaningFee: 90 }, 3)).toEqual({ total: 2190, deposit: 657, balance: 1533 });
});

test("acompte + solde = total, même avec des centimes", () => {
  for (let price = 99.01; price < 110; price += 0.37) {
    const q = quote({ pricePerNight: price, cleaningFee: 19.99 }, 7);
    expect(Math.round((q.deposit + q.balance) * 100)).toBe(Math.round(q.total * 100));
  }
});
