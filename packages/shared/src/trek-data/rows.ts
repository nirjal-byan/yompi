import { z } from "zod";
import {
  ConditionCategorySchema,
  CostCategorySchema,
  CostUnitSchema,
  PermitUnitSchema,
  StayTierSchema,
} from "./enums.js";
import {
  blankToUndefined,
  optionalText,
  optionalWholeNumber,
  requiredText,
  slug,
  sourceFields,
  wholeNumber,
} from "./validation.js";

export const TrekRowSchema = z
  .object({
    slug,
    name: requiredText(120),
    region: requiredText(80),

    trailName: optionalText(200),
    mapFeatureName: optionalText(200),
    minDays: wholeNumber(1, 60),
    maxDays: wholeNumber(1, 60),

    highestPointM: optionalWholeNumber(100, 9000),
    startPlace: optionalText(120),
    endPlace: optionalText(120),
    notes: optionalText(),
    ...sourceFields,
  })
  .refine((row) => row.maxDays >= row.minDays, {
    message: "maxDays cannot be less than minDays",
    path: ["maxDays"],
  });
export type TrekRow = z.infer<typeof TrekRowSchema>;

export const PermitRowSchema = z.object({
  slug,
  name: requiredText(160),
  authority: requiredText(160),

  appliesTo: requiredText(200),
  amountNpr: wholeNumber(0, 10_000_000),
  unit: PermitUnitSchema,
  notes: optionalText(),

  trekSlugs: z
    .string({ required_error: "required" })
    .trim()
    .min(1, "list at least one trek slug")
    .transform((value) =>
      value
        .split(";")
        .map((part) => part.trim())
        .filter(Boolean),
    )
    .pipe(z.array(slug).min(1, "list at least one trek slug")),
  ...sourceFields,
});
export type PermitRow = z.infer<typeof PermitRowSchema>;

export const CostRowSchema = z.object({
  slug,
  category: CostCategorySchema,
  label: requiredText(160),
  amountNpr: wholeNumber(0, 10_000_000),
  unit: CostUnitSchema,

  trekSlug: z.preprocess(blankToUndefined, slug.optional()),
  notes: optionalText(),
  ...sourceFields,
});
export type CostRow = z.infer<typeof CostRowSchema>;

export const StayRowSchema = z.object({
  slug,
  name: requiredText(160),
  place: requiredText(120),
  trekSlug: slug,
  tier: z.preprocess(blankToUndefined, StayTierSchema.optional()),
  pricePerNightNpr: optionalWholeNumber(0, 1_000_000),
  elevationM: optionalWholeNumber(0, 9000),
  notes: optionalText(),
  ...sourceFields,
});
export type StayRow = z.infer<typeof StayRowSchema>;

export const ConditionRowSchema = z.object({
  slug,
  title: requiredText(160),
  summary: requiredText(1200),
  category: ConditionCategorySchema,
  trekSlug: z.preprocess(blankToUndefined, slug.optional()),
  ...sourceFields,
});
export type ConditionRow = z.infer<typeof ConditionRowSchema>;

export const ItineraryDayRowSchema = z.object({
  slug,
  trekSlug: slug,
  dayNumber: wholeNumber(1, 60),
  title: requiredText(160),
  fromPlace: requiredText(120),
  toPlace: requiredText(120),
  overnightPlace: optionalText(120),
  overnightElevationM: optionalWholeNumber(0, 9000),
  hoursText: optionalText(60),
  notes: optionalText(),
  ...sourceFields,
});
export type ItineraryDayRow = z.infer<typeof ItineraryDayRowSchema>;
