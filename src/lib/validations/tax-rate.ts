import { z } from "zod";

export const taxRateSchema = z.object({
  name: z.string().trim().min(1).max(60),
  rate: z.coerce.number().min(0).max(100),
  isExempt: z.coerce.boolean().optional(),
});
