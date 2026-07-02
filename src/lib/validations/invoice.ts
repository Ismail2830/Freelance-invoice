import { z } from "zod";

export const invoiceLineSchema = z.object({
  itemId: z.string().trim().optional().or(z.literal("")),
  description: z.string().trim().min(1).max(500),
  quantity: z.coerce.number().positive().max(999_999),
  unitPrice: z.coerce.number().min(0).max(999_999_999),
  taxRateId: z.string().trim().optional().or(z.literal("")),
});

export const invoiceSchema = z.object({
  clientId: z.string().trim().min(1),
  currency: z.string().trim().length(3),
  issueDate: z.string().trim().min(1),
  dueDate: z.string().trim().optional().or(z.literal("")),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
  termsAndConditions: z.string().trim().max(2000).optional().or(z.literal("")),
  lines: z.array(invoiceLineSchema).min(1),
});

export type InvoiceLineInput = z.infer<typeof invoiceLineSchema>;
export type InvoiceInput = z.infer<typeof invoiceSchema>;
