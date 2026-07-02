import { z } from "zod";

export const stripeConfigSchema = z.object({
  secretKey: z.string().trim().optional().or(z.literal("")),
  publishableKey: z.string().trim().max(200).optional().or(z.literal("")),
  webhookSecret: z.string().trim().optional().or(z.literal("")),
  isEnabled: z.coerce.boolean().optional(),
});
