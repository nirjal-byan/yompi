import type { ConditionCategory, CostCategory, CostUnit, PermitUnit, StayTier } from "./enums.js";
import type { SourcedRecord } from "./source.js";

export interface TrekRecord extends SourcedRecord {
  slug: string;
  name: string;
  region: string;
  trailName: string | null;
  mapFeatureName: string | null;
  minDays: number;
  maxDays: number;
  highestPointM: number | null;
  startPlace: string | null;
  endPlace: string | null;
  notes: string | null;
}

export interface PermitRecord extends SourcedRecord {
  slug: string;
  name: string;
  authority: string;
  appliesTo: string;
  amountNpr: number;
  unit: PermitUnit;
  trekSlugs: string[];
  notes: string | null;
}

export interface CostRecord extends SourcedRecord {
  slug: string;
  category: CostCategory;
  label: string;
  amountNpr: number;
  unit: CostUnit;
  trekSlug: string | null;
  notes: string | null;
}

export interface StayRecord extends SourcedRecord {
  slug: string;
  name: string;
  place: string;
  trekSlug: string;
  tier: StayTier | null;
  pricePerNightNpr: number | null;
  elevationM: number | null;
  notes: string | null;
}

export interface ConditionRecord extends SourcedRecord {
  slug: string;
  title: string;
  summary: string;
  category: ConditionCategory;
  trekSlug: string | null;
}

export interface ItineraryDayRecord extends SourcedRecord {
  slug: string;
  trekSlug: string;
  dayNumber: number;
  title: string;
  fromPlace: string;
  toPlace: string;
  overnightPlace: string | null;
  overnightElevationM: number | null;
  hoursText: string | null;
  notes: string | null;
}
