import { expect, test } from "vitest";
import { parseRecipients } from "./email";

test("plusieurs destinataires séparés par des virgules", () => {
  expect(parseRecipients("a@example.com, b@example.com,")).toEqual(["a@example.com", "b@example.com"]);
  expect(parseRecipients(undefined)).toEqual([]);
});
