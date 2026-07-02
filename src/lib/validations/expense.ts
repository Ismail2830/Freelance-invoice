import { z } from "zod";

export const expenseCategorySchema = z.object({
  name: z.string().trim().min(1).max(100),
});

export const expenseSchema = z.object({
  vendorName: z.string().trim().min(1).max(200),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  categoryId: z.string().trim().optional().or(z.literal("")),
  clientId: z.string().trim().optional().or(z.literal("")),
  expenseDate: z.string().trim().min(1),
  currency: z.string().trim().length(3),
  amount: z.coerce.number().min(0).max(999_999_999),
  taxRateId: z.string().trim().optional().or(z.literal("")),
  paymentMethod: z.enum(["BANK_TRANSFER", "CASH", "CHECK", "CARD"]),
  isBillable: z.coerce.boolean().optional(),
  receiptUrl: z.string().trim().max(2000).optional().or(z.literal("")),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

export type ExpenseCategoryInput = z.infer<typeof expenseCategorySchema>;
export type ExpenseInput = z.infer<typeof expenseSchema>;
