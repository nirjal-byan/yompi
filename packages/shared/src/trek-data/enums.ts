import { z } from "zod";

export const PermitUnitSchema = z.enum(["PER_PERSON", "PER_PERSON_PER_DAY", "PER_GROUP"]);
export type PermitUnit = z.infer<typeof PermitUnitSchema>;

export const CostCategorySchema = z.enum([
  "GUIDE_DAILY",
  "PORTER_DAILY",
  "FOOD_DAILY",
  "LODGING_BUDGET",
  "LODGING_STANDARD",
  "LODGING_COMFORT",
  "TRANSPORT",
  "OTHER",
]);
export type CostCategory = z.infer<typeof CostCategorySchema>;

export const CostUnitSchema = z.enum(["PER_DAY", "PER_NIGHT", "PER_PERSON", "PER_TRIP"]);
export type CostUnit = z.infer<typeof CostUnitSchema>;

export const StayTierSchema = z.enum(["BUDGET", "STANDARD", "COMFORT"]);
export type StayTier = z.infer<typeof StayTierSchema>;

export const ConditionCategorySchema = z.enum(["WEATHER", "OFFICIAL_ADVISORY", "TRAIL_REPORT"]);
export type ConditionCategory = z.infer<typeof ConditionCategorySchema>;

export const CONDITION_STALE_AFTER_DAYS = 30;
