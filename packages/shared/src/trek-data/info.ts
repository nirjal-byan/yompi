import type { ConditionCategory, CostCategory, CostUnit, PermitUnit, StayTier } from "./enums.js";
import type { ConditionRecord, ItineraryDayRecord, StayRecord } from "./records.js";
import type { SourceCitation } from "./source.js";

export interface PermitInfo {
  name: string;
  authority: string;
  appliesTo: string;
  amountNpr: number;
  unit: PermitUnit;
  notes: string | null;
  source: SourceCitation;
}

export interface CostInfo {
  category: CostCategory;
  label: string;
  amountNpr: number;
  unit: CostUnit;

  specific: boolean;
  notes: string | null;
  source: SourceCitation;
}

export interface DifficultyFactor {
  label: string;
  detail: string;
  points: number;
}

export interface DifficultyEstimate {
  stars: 1 | 2 | 3 | 4 | 5;
  points: number;
  maxPoints: number;
  factors: DifficultyFactor[];
  caveat: string;
}

export interface TrekInfo {
  slug: string;
  name: string;
  region: string;
  minDays: number;
  maxDays: number;
  highestPointM: number | null;
  startPlace: string | null;
  endPlace: string | null;
  notes: string | null;
  source: SourceCitation;
  permits: PermitInfo[];
  costs: CostInfo[];
  difficulty: DifficultyEstimate | null;
}

export type CostBasis = "PERMITS_ONLY" | "PERMITS_AND_DAILY_COSTS";

export interface TrekSummary {
  slug: string;
  name: string;
  region: string;
  minDays: number;
  maxDays: number;
  highestPointM: number | null;
  startPlace: string | null;
  endPlace: string | null;
  notes: string | null;
  trailId: string | null;
  mapFeatureId: string | null;
  estimatedCostNpr: number | null;
  costBasis: CostBasis | null;
}

export interface StayInfo extends Omit<StayRecord, "sourceName" | "sourceUrl" | "verifiedAt"> {
  trekName: string;
  region: string;
  source: SourceCitation;
}

export interface ConditionInfo extends Omit<
  ConditionRecord,
  "sourceName" | "sourceUrl" | "verifiedAt"
> {
  trekName: string | null;
  source: SourceCitation;
}

export interface ItineraryStay {
  name: string;
  tier: StayTier | null;
  pricePerNightNpr: number | null;
}

export interface ItineraryDayInfo extends Omit<
  ItineraryDayRecord,
  "sourceName" | "sourceUrl" | "verifiedAt" | "trekSlug"
> {
  source: SourceCitation;
  stays: ItineraryStay[];
}
