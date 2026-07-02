"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/server/db/prisma";
import { requireOrgRole } from "@/server/context/org-context";
import { setExpenseCategoryActive } from "@/server/repositories/expense-category.repository";
import { expenseCategorySchema } from "@/lib/validations/expense";

export type FormActionState = { error?: string; success?: boolean } | undefined;

export async function createExpenseCategory(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const ctx = await requireOrgRole("ADMIN");

  const parsed = expenseCategorySchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return { error: "Veuillez vérifier les champs du formulaire." };
  }

  await prisma.expenseCategory.create({
    data: { organizationId: ctx.organizationId, name: parsed.data.name },
  });

  revalidatePath("/settings/expense-categories");
  return { success: true };
}

export async function toggleExpenseCategoryActive(
  categoryId: string,
  isActive: boolean,
): Promise<void> {
  const ctx = await requireOrgRole("ADMIN");
  await setExpenseCategoryActive(ctx.organizationId, categoryId, isActive);
  revalidatePath("/settings/expense-categories");
}
