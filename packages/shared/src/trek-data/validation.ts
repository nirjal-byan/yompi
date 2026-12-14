import { z } from "zod";

export const blankToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

export const requiredText = (max = 300) =>
  z.string({ required_error: "required" }).trim().min(1, "required").max(max);
export const optionalText = (max = 600) =>
  z.preprocess(blankToUndefined, z.string().trim().max(max).optional());

export const slug = z
  .string({ required_error: "required" })
  .trim()
  .regex(
    /^[a-z0-9]+(-[a-z0-9]+)*$/,
    "use lowercase letters, numbers and dashes, e.g. annapurna-circuit",
  );

export const wholeNumber = (min: number, max: number) =>
  z.preprocess(
    (value) => (blankToUndefined(value) === undefined ? undefined : Number(value)),
    z
      .number({ required_error: "required", invalid_type_error: "must be a number" })
      .int("must be a whole number")
      .min(min, `must be at least ${min}`)
      .max(max, `must be at most ${max}`),
  );

export const optionalWholeNumber = (min: number, max: number) =>
  z.preprocess(
    (value) => (blankToUndefined(value) === undefined ? undefined : Number(value)),
    z
      .number({ invalid_type_error: "must be a number" })
      .int("must be a whole number")
      .min(min)
      .max(max)
      .optional(),
  );

export const isoDate = z
  .string({ required_error: "required" })
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "use YYYY-MM-DD")
  .refine((value) => !Number.isNaN(Date.parse(value)), "not a real date")
  .refine(
    (value) => Date.parse(value) <= Date.now() + 86_400_000,
    "a verified date cannot be in the future",
  );

export const sourceUrl = z
  .string({ required_error: "required" })
  .trim()
  .min(1, "required")
  .url("must be a full link, e.g. https://example.org/page")
  .refine((value) => /^https?:\/\//i.test(value), "must start with http:// or https://");

export const sourceFields = {
  sourceName: requiredText(200),
  sourceUrl,
  verifiedAt: isoDate,
};

export interface FieldError {
  field: string;
  message: string;
}

export function validateRow<S extends z.ZodTypeAny>(
  schema: S,
  input: unknown,
): { ok: true; data: z.output<S> } | { ok: false; errors: FieldError[] } {
  const result = schema.safeParse(input);
  if (result.success) return { ok: true, data: result.data };
  const seen = new Set<string>();
  const errors: FieldError[] = [];
  for (const issue of result.error.issues) {
    const field = issue.path.join(".") || "form";
    if (seen.has(field)) continue;
    seen.add(field);
    errors.push({ field, message: issue.message });
  }
  return { ok: false, errors };
}
