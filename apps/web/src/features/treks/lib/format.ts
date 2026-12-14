import type { CostBasis, TrekSummary } from "@yompi/shared";

export function formatDays({ minDays, maxDays }: Pick<TrekSummary, "minDays" | "maxDays">): string {
  return minDays === maxDays ? `${minDays} days` : `${minDays}–${maxDays} days`;
}

export function formatRoute({ startPlace, endPlace }: TrekSummary): string | null {
  const places = [startPlace, endPlace].filter(Boolean);

  return places.length ? places.join(" → ") : null;
}

export function formatMetres(metres: number): string {
  return `${metres.toLocaleString("en-US")} m`;
}

export interface EstimateParts {
  prefix: string;
  amountNpr: number;
}

export function estimateParts(
  trek: Pick<TrekSummary, "estimatedCostNpr" | "costBasis">,
): EstimateParts | null {
  if (!trek.estimatedCostNpr) return null;

  return {
    prefix: trek.costBasis === "PERMITS_ONLY" ? "Permits" : "From",
    amountNpr: trek.estimatedCostNpr,
  };
}

export const ESTIMATE_LABEL: Record<CostBasis, string> = {
  PERMITS_ONLY: "Permit fees",
  PERMITS_AND_DAILY_COSTS: "Permits and daily costs",
};
