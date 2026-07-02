import { z } from "zod";

export const manualPaymentSchema = z.object({
  invoiceId: z.string().trim().min(1),
  currency: z.string().trim().length(3),
  amount: z.coerce.number().positive().max(999_999_999),
  method: z.enum(["BANK_TRANSFER", "CASH", "CHECK"]),
  paidAt: z.string().trim().min(1),
  reference: z.string().trim().max(120).optional().or(z.literal("")),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});
