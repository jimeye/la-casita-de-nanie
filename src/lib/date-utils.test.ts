import { describe, it, expect } from "vitest";
import { nightsBetween, isDateBlocked, hasBlockedNightBetween } from "./date-utils";

describe("date-utils", () => {
  it("computes nights between two dates", () => {
    expect(nightsBetween("2026-08-10", "2026-08-15")).toBe(5);
  });

  it("detects a blocked date within a range", () => {
    const ranges = [{ start: "2026-08-10", end: "2026-08-15" }];
    expect(isDateBlocked("2026-08-12", ranges)).toBe(true);
    expect(isDateBlocked("2026-08-15", ranges)).toBe(false); // checkout day is free
    expect(isDateBlocked("2026-08-09", ranges)).toBe(false);
  });

  it("detects overlap between a candidate stay and blocked ranges", () => {
    const ranges = [{ start: "2026-08-10", end: "2026-08-15" }];
    expect(hasBlockedNightBetween("2026-08-08", "2026-08-12", ranges)).toBe(true);
    expect(hasBlockedNightBetween("2026-08-01", "2026-08-05", ranges)).toBe(false);
    expect(hasBlockedNightBetween("2026-08-15", "2026-08-18", ranges)).toBe(false);
  });
});
