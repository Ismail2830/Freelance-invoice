import { z } from "zod";

export const itemSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  sku: z.string().trim().max(60).optional().or(z.literal("")),
  unitPrice: z.coerce.number().min(0).max(999_999_999),
  currency: z.string().trim().length(3),
  defaultTaxRateId: z.string().trim().optional().or(z.literal("")),
  unit: z.string().trim().max(40).optional().or(z.literal("")),
});
