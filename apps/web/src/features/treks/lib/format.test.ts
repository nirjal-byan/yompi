import { describe, expect, it } from "vitest";
import { formatDays, formatEstimate, formatNpr, formatRoute } from "./format";

describe("formatDays", () => {
  it("shows a single figure or a range", () => {
    expect(formatDays({ minDays: 7, maxDays: 7 })).toBe("7 days");
    expect(formatDays({ minDays: 6, maxDays: 12 })).toBe("6–12 days");
  });
});

describe("formatRoute", () => {
  const base = {
    slug: "t",
    name: "T",
    region: "R",
    minDays: 1,
    maxDays: 1,
    highestPointM: null,
    notes: null,
    trailId: null,
    mapFeatureId: null,
    estimatedCostNpr: null,
    costBasis: null,
  };

  it("joins the start and end places and skips missing ones", () => {
    expect(formatRoute({ ...base, startPlace: "Lukla", endPlace: "Lukla" })).toBe("Lukla → Lukla");
    expect(formatRoute({ ...base, startPlace: "Jumla", endPlace: null })).toBe("Jumla");
    expect(formatRoute({ ...base, startPlace: null, endPlace: null })).toBeNull();
  });
});

describe("formatEstimate", () => {
  it("says permits only until daily costs are part of the estimate", () => {
    expect(formatEstimate({ estimatedCostNpr: 3000, costBasis: "PERMITS_ONLY" })).toBe(
      `Permits ${formatNpr(3000)} / person`,
    );
    expect(formatEstimate({ estimatedCostNpr: 9000, costBasis: "PERMITS_AND_DAILY_COSTS" })).toBe(
      `From ${formatNpr(9000)} / person`,
    );
  });

  it("returns nothing without an estimate", () => {
    expect(formatEstimate({ estimatedCostNpr: null, costBasis: null })).toBeNull();
  });
});
