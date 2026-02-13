import { z } from "zod";

const sessionMaxMinutes = 60 * 24 * 30;

const nonEmptyStringSchema = z.string().trim().min(1);

const optionalExpiresInMinsSchema = z.coerce.number().int().positive().max(sessionMaxMinutes).optional();

export const loginRequestSchema = z.object({
  username: nonEmptyStringSchema,
  password: z.string().min(1),
  expiresInMins: optionalExpiresInMinsSchema,
});

export const refreshRequestSchema = z.object({
  refreshToken: nonEmptyStringSchema.optional(),
  expiresInMins: optionalExpiresInMinsSchema,
});

export const authUserSchema = z
  .object({
    id: z.number(),
    username: z.string(),
    email: z.string().email().optional(),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    gender: z.string().optional(),
    image: z.string().optional(),
  })
  .passthrough();

export const authTokensSchema = z.object({
  accessToken: nonEmptyStringSchema,
  refreshToken: nonEmptyStringSchema,
});

export const loginProviderResponseSchema = authUserSchema.extend(authTokensSchema.shape);

export const refreshProviderResponseSchema = authTokensSchema;

export const loginResponseSchema = z.object({
  user: authUserSchema,
});

export const authStatusResponseSchema = z.object({
  status: z.literal("ok"),
});

export type LoginRequest = z.infer<typeof loginRequestSchema>;
