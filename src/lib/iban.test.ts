import { expect, test } from "vitest";
import { formatIban, isValidIban } from "./iban";

test("contrôle et mise en forme de l'IBAN", () => {
  // IBAN d'exemple publics
  expect(isValidIban("ES91 2100 0418 4502 0005 1332")).toBe(true);
  expect(isValidIban("FR14 2004 1010 0505 0001 3M02 606")).toBe(true);
  expect(isValidIban("ES91 2100 0418 4502 0005 1333")).toBe(false);
  expect(isValidIban("")).toBe(false);
  expect(formatIban("es9121000418450200051332")).toBe("ES91 2100 0418 4502 0005 1332");
});
