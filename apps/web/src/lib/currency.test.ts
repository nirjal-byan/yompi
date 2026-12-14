import { describe, expect, it } from "vitest";
import { formatMoney, isCurrency } from "./currency";

describe("formatMoney", () => {
  it("shows rupees with grouping", () => {
    expect(formatMoney(3000, "NPR", 134)).toBe("NPR 3,000");
  });

  it("converts to whole dollars for larger amounts", () => {
    expect(formatMoney(13_400, "USD", 134)).toBe("≈ $100");
  });

  it("keeps cents for small amounts", () => {
    expect(formatMoney(670, "USD", 134)).toBe("≈ $5.00");
  });

  it("falls back to rupees when no rate is known", () => {
    expect(formatMoney(3000, "USD", null)).toBe("NPR 3,000");
  });
});

describe("isCurrency", () => {
  it("accepts only supported currencies", () => {
    expect(isCurrency("USD")).toBe(true);
    expect(isCurrency("EUR")).toBe(false);
  });
});
