import type { TrekSummary } from "@yompi/shared";

export interface SavedStats {
  count: number;
  highestPointM: number | null;
  longestDays: number | null;
  estimatedCostNpr: number | null;
}

const STARTER_COUNT = 3;
const POPULAR_SLUGS = [
  "everest-base-camp",
  "annapurna-base-camp",
  "annapurna-circuit",
  "langtang-valley",
];

const largest = (values: number[]) => (values.length > 0 ? Math.max(...values) : null);

export function savedStats(treks: TrekSummary[]): SavedStats {
  const costs = treks.flatMap((trek) => trek.estimatedCostNpr ?? []);

  return {
    count: treks.length,
    highestPointM: largest(treks.flatMap((trek) => trek.highestPointM ?? [])),
    longestDays: largest(treks.map((trek) => trek.maxDays)),
    estimatedCostNpr: costs.length > 0 ? costs.reduce((total, cost) => total + cost, 0) : null,
  };
}

export function starterTreks(treks: TrekSummary[], saved: TrekSummary[]): TrekSummary[] {
  const savedSlugs = new Set(saved.map((trek) => trek.slug));

  return treks
    .filter((trek) => !savedSlugs.has(trek.slug))
    .sort((a, b) => a.maxDays - b.maxDays || a.name.localeCompare(b.name))
    .slice(0, STARTER_COUNT);
}

export function popularTreks(treks: TrekSummary[]): TrekSummary[] {
  return POPULAR_SLUGS.flatMap((slug) => treks.filter((trek) => trek.slug === slug));
}
