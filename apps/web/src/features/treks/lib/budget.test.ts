import { describe, expect, it } from "vitest";
import type { CostInfo, PermitInfo } from "@yompi/shared";
import { calculateBudget } from "./budget";

const source = {
  name: "Guide",
  url: "https://example.org",
  verifiedAt: "2026-12-05",
  stale: false,
};

const permit = (amountNpr: number, unit: PermitInfo["unit"]): PermitInfo => ({
  name: `Permit ${unit}`,
  authority: "Authority",
  appliesTo: "Area",
  amountNpr,
  unit,
  notes: null,
  source,
});

const cost = (
  category: CostInfo["category"],
  amountNpr: number,
  unit: CostInfo["unit"],
  specific = false,
): CostInfo => ({ category, label: category, amountNpr, unit, specific, notes: null, source });

const input = { groupSize: 2, days: 5, tier: "BUDGET" as const, includeGuide: false, porters: 0 };

describe("calculateBudget", () => {
  it("multiplies permits by group size and days where the unit says so", () => {
    const budget = calculateBudget(
      input,
      [permit(3000, "PER_PERSON"), permit(100, "PER_PERSON_PER_DAY"), permit(500, "PER_GROUP")],
      [],
    );

    expect(budget.lines[0].amountNpr).toBe(3000 * 2 + 100 * 2 * 5 + 500);
  });

  it("charges lodging for one night fewer than the days", () => {
    const budget = calculateBudget(input, [], [cost("LODGING_BUDGET", 500, "PER_NIGHT")]);

    expect(budget.lines[1]).toEqual({ label: "Budget lodging", amountNpr: 500 * 4 * 2 });
  });

  it("prefers a trek-specific rate over a general one", () => {
    const budget = calculateBudget(
      input,
      [],
      [cost("FOOD_DAILY", 1000, "PER_DAY"), cost("FOOD_DAILY", 2500, "PER_DAY", true)],
    );

    expect(budget.lines[2].amountNpr).toBe(2500 * 5 * 2);
  });

  it("adds guide and porters only when asked and prices them per day", () => {
    const costs = [cost("GUIDE_DAILY", 4000, "PER_DAY"), cost("PORTER_DAILY", 2500, "PER_DAY")];
    const without = calculateBudget(input, [], costs);
    const withBoth = calculateBudget({ ...input, includeGuide: true, porters: 2 }, [], costs);

    expect(without.lines.map((line) => line.label)).not.toContain("Guide");
    expect(withBoth.lines.slice(-2)).toEqual([
      { label: "Guide", amountNpr: 4000 * 5 },
      { label: "2 porters", amountNpr: 2500 * 5 * 2 },
    ]);
  });

  it("lists lines with no sourced rate instead of guessing a price", () => {
    const budget = calculateBudget(input, [permit(3000, "PER_PERSON")], []);

    expect(budget.missing).toEqual(["Budget lodging", "Food", "Transport"]);
    expect(budget.totalNpr).toBe(6000);
    expect(budget.perPersonNpr).toBe(3000);
  });
});
