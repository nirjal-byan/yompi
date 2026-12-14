import { describe, expect, it } from "vitest";
import type { ItineraryDayInfo } from "@yompi/shared";
import { buildJourney, cityFromPlace, gatewayCity } from "./journey";

const transfer = {
  options: [{ mode: "Flight", duration: "25-30 minutes" }],
  source: null,
};

const source = {
  name: "Guide",
  url: "https://example.org",
  verifiedAt: "2026-12-05",
  stale: false,
};

function day(dayNumber: number, fromPlace: string, toPlace: string): ItineraryDayInfo {
  return {
    slug: `d-${dayNumber}`,
    dayNumber,
    title: `${fromPlace} to ${toPlace}`,
    fromPlace,
    toPlace,
    overnightPlace: toPlace,
    overnightElevationM: null,
    hoursText: null,
    notes: null,
    source,
    stays: [],
  };
}

const loop = [day(1, "Pokhara", "Ulleri"), day(2, "Ulleri", "Pokhara")];
const oneWay = [day(1, "Kathmandu", "Jomsom"), day(2, "Jomsom", "Pokhara")];

describe("cityFromPlace", () => {
  it("matches the two start cities ignoring case and spacing", () => {
    expect(cityFromPlace("  pokhara ")).toBe("POKHARA");
    expect(cityFromPlace("KATHMANDU")).toBe("KATHMANDU");
  });

  it("returns null for any other place", () => {
    expect(cityFromPlace("Namche Bazaar")).toBeNull();
  });
});

describe("gatewayCity", () => {
  it("is the city the first day starts in", () => {
    expect(gatewayCity(loop)).toBe("POKHARA");
    expect(gatewayCity(oneWay)).toBe("KATHMANDU");
  });

  it("is null when the plan starts somewhere else or is empty", () => {
    expect(gatewayCity([day(1, "Jumla", "Chere Chaur")])).toBeNull();
    expect(gatewayCity([])).toBeNull();
  });
});

describe("buildJourney", () => {
  it("adds no transfers when starting in the gateway city of a loop", () => {
    expect(buildJourney(loop, "POKHARA", transfer).map((step) => step.kind)).toEqual([
      "TREK",
      "TREK",
    ]);
  });

  it("adds a transfer before and after when starting in the other city", () => {
    const journey = buildJourney(loop, "KATHMANDU", transfer);

    expect(journey.map((step) => step.kind)).toEqual(["TRANSFER", "TREK", "TREK", "TRANSFER"]);
    expect(journey.map((step) => step.dayNumber)).toEqual([1, 2, 3, 4]);
    expect(journey[0].overnightPlace).toBe("Pokhara");
    expect(journey[3].toPlace).toBe("Kathmandu");
    expect(journey[3].overnightPlace).toBeNull();
  });

  it("handles a one-way plan that ends in a different city", () => {
    expect(buildJourney(oneWay, "KATHMANDU", transfer).map((step) => step.kind)).toEqual([
      "TREK",
      "TREK",
      "TRANSFER",
    ]);
    expect(buildJourney(oneWay, "POKHARA", transfer).map((step) => step.kind)).toEqual([
      "TRANSFER",
      "TREK",
      "TREK",
    ]);
  });

  it("adds no transfers when the plan does not start or end in a city", () => {
    const remote = [day(1, "Jumla", "Chere Chaur"), day(2, "Chere Chaur", "Jumla")];

    expect(buildJourney(remote, "KATHMANDU", transfer)).toHaveLength(2);
  });

  it("returns nothing for a trek without itinerary days", () => {
    expect(buildJourney([], "POKHARA", transfer)).toEqual([]);
  });
});
