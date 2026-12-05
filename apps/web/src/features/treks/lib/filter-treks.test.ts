import { describe, expect, it } from "vitest";
import type { TrekSummary } from "@yompi/shared";
import { applyFilters, defaultFilters, getBounds } from "./filter-treks";

function trek(overrides: Partial<TrekSummary>): TrekSummary {
  return {
    slug: "t",
    name: "Trek",
    region: "Annapurna",
    minDays: 5,
    maxDays: 7,
    highestPointM: 4000,
    startPlace: null,
    endPlace: null,
    notes: null,
    trailId: null,
    mapFeatureId: null,
    estimatedCostNpr: 3000,
    costBasis: "PERMITS_ONLY",
    ...overrides,
  };
}

const treks = [
  trek({ slug: "a", region: "Annapurna", highestPointM: 4130, estimatedCostNpr: 3000 }),
  trek({ slug: "b", region: "Everest", highestPointM: 5364, estimatedCostNpr: 6000 }),
  trek({ slug: "c", region: "Dolpo", highestPointM: null, estimatedCostNpr: null }),
];

describe("getBounds", () => {
  it("lists regions alphabetically and rounds the limits up", () => {
    expect(getBounds(treks)).toEqual({
      regions: ["Annapurna", "Dolpo", "Everest"],
      maxCostNpr: 6000,
      maxAltitudeM: 5400,
    });
  });
});

describe("applyFilters", () => {
  const bounds = getBounds(treks);

  it("shows everything, including treks with unknown values, by default", () => {
    expect(applyFilters(treks, defaultFilters(bounds), bounds)).toHaveLength(3);
  });

  it("filters by region", () => {
    const filters = { ...defaultFilters(bounds), regions: ["Everest"] };

    expect(applyFilters(treks, filters, bounds).map((item) => item.slug)).toEqual(["b"]);
  });

  it("hides treks with unknown values once a limit is lowered", () => {
    const filters = { ...defaultFilters(bounds), maxAltitudeM: 5000 };

    expect(applyFilters(treks, filters, bounds).map((item) => item.slug)).toEqual(["a"]);
  });

  it("applies the price limit to the estimate", () => {
    const filters = { ...defaultFilters(bounds), maxCostNpr: 3000 };

    expect(applyFilters(treks, filters, bounds).map((item) => item.slug)).toEqual(["a"]);
  });
});
