"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import {
  createExpense,
  updateExpense,
  deleteExpense,
} from "@/server/repositories/expense.repository";
import { expenseSchema } from "@/lib/validations/expense";
import { redirect } from "@/i18n/navigation";

export type FormActionState = { error?: string } | undefined;

export async function upsertExpense(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const ctx = await getCurrentOrgContext();

  const parsed = expenseSchema.safeParse({
    vendorName: formData.get("vendorName"),
    description: formData.get("description"),
    categoryId: formData.get("categoryId"),
    clientId: formData.get("clientId"),
    expenseDate: formData.get("expenseDate"),
    currency: formData.get("currency"),
    amount: formData.get("amount"),
    taxRateId: formData.get("taxRateId"),
    paymentMethod: formData.get("paymentMethod"),
    isBillable: formData.get("isBillable") === "on",
    receiptUrl: formData.get("receiptUrl"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return { error: "Veuillez vérifier les champs du formulaire." };
  }

  const expenseId = formData.get("id");

  if (typeof expenseId === "string" && expenseId) {
    const updated = await updateExpense(ctx.organizationId, expenseId, parsed.data);
    if (!updated) return { error: "Dépense introuvable." };
  } else {
    await createExpense(ctx.organizationId, parsed.data);
  }

  revalidatePath("/expenses");
  const locale = await getLocale();
  redirect({ href: "/expenses", locale });
}

export async function deleteExpenseAction(expenseId: string): Promise<void> {
  const ctx = await getCurrentOrgContext();
  await deleteExpense(ctx.organizationId, expenseId);
  revalidatePath("/expenses");
}
