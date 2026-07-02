import { z } from "zod";

export const recurringInvoiceLineSchema = z.object({
  itemId: z.string().trim().optional().or(z.literal("")),
  description: z.string().trim().min(1).max(500),
  quantity: z.coerce.number().positive().max(999_999),
  unitPrice: z.coerce.number().min(0).max(999_999_999),
  taxRateId: z.string().trim().optional().or(z.literal("")),
});

export const recurringInvoiceSchema = z.object({
  name: z.string().trim().min(1).max(200),
  clientId: z.string().trim().min(1),
  currency: z.string().trim().length(3),
  frequency: z.enum(["WEEKLY", "MONTHLY", "QUARTERLY", "YEARLY"]),
  startDate: z.string().trim().min(1),
  endDate: z.string().trim().optional().or(z.literal("")),
  dueInDays: z.coerce.number().int().min(0).max(365),
  autoFinalize: z.coerce.boolean(),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
  termsAndConditions: z.string().trim().max(2000).optional().or(z.literal("")),
  lines: z.array(recurringInvoiceLineSchema).min(1),
});

export type RecurringInvoiceLineInput = z.infer<typeof recurringInvoiceLineSchema>;
export type RecurringInvoiceInput = z.infer<typeof recurringInvoiceSchema>;
