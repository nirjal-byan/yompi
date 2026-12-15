import { z } from "zod";

export const LOGIN_LINK_TTL_MINUTES = 15;
export const LOGIN_CODE_LENGTH = 6;

const EmailSchema = z.string().trim().toLowerCase().email().max(254);

export const RequestLinkSchema = z.discriminatedUnion("mode", [
  z.object({ mode: z.literal("login"), email: EmailSchema }),
  z.object({
    mode: z.literal("signup"),
    email: EmailSchema,
    name: z.string().trim().min(1, "Please tell us what to call you").max(80),
  }),
]);
export type RequestLinkInput = z.infer<typeof RequestLinkSchema>;

export const VerifyCodeSchema = z.object({
  email: EmailSchema,
  code: z
    .string()
    .trim()
    .regex(new RegExp(`^\\d{${LOGIN_CODE_LENGTH}}$`), `Enter the ${LOGIN_CODE_LENGTH}-digit code`),
});
export type VerifyCodeInput = z.infer<typeof VerifyCodeSchema>;

export interface AuthUser {
  id: string;
  email: string;
  name: string;

  isAdmin?: boolean;
}
