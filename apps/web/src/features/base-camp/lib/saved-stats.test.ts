import { describe, expect, it } from "vitest";
import type { TrekSummary } from "@yompi/shared";
import { popularTreks, savedStats, starterTreks } from "./saved-stats";

const trek = (slug: string, maxDays: number, estimatedCostNpr: number | null = null) =>
  ({
    slug,
    name: slug,
    maxDays,
    highestPointM: maxDays * 500,
    estimatedCostNpr,
  }) as TrekSummary;

describe("savedStats", () => {
  it("summarises the saved treks", () => {
    expect(savedStats([trek("a", 7, 3000), trek("b", 10)])).toEqual({
      count: 2,
      highestPointM: 5000,
      longestDays: 10,
      estimatedCostNpr: 3000,
    });
  });

  it("has no figures when nothing is saved", () => {
    expect(savedStats([])).toEqual({
      count: 0,
      highestPointM: null,
      longestDays: null,
      estimatedCostNpr: null,
    });
  });
});

describe("starterTreks", () => {
  it("suggests the shortest treks that are not saved yet", () => {
    const all = [trek("long", 20), trek("short", 5), trek("mid", 9), trek("saved", 3)];

    expect(starterTreks(all, [all[3]]).map(({ slug }) => slug)).toEqual(["short", "mid", "long"]);
  });
});

describe("popularTreks", () => {
  it("keeps the curated order and skips treks that do not exist", () => {
    const all = [trek("annapurna-circuit", 15), trek("everest-base-camp", 12), trek("other", 5)];

    expect(popularTreks(all).map(({ slug }) => slug)).toEqual([
      "everest-base-camp",
      "annapurna-circuit",
    ]);
  });
});
