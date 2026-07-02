import { z } from "zod";

export const estimateLineSchema = z.object({
  itemId: z.string().trim().optional().or(z.literal("")),
  description: z.string().trim().min(1).max(500),
  quantity: z.coerce.number().positive().max(999_999),
  unitPrice: z.coerce.number().min(0).max(999_999_999),
  taxRateId: z.string().trim().optional().or(z.literal("")),
});

export const estimateSchema = z.object({
  clientId: z.string().trim().min(1),
  currency: z.string().trim().length(3),
  issueDate: z.string().trim().min(1),
  expiryDate: z.string().trim().optional().or(z.literal("")),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
  lines: z.array(estimateLineSchema).min(1),
});

export type EstimateLineInput = z.infer<typeof estimateLineSchema>;
export type EstimateInput = z.infer<typeof estimateSchema>;
