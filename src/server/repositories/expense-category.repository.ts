import "server-only";
import { prisma } from "@/server/db/prisma";

export function listExpenseCategories(organizationId: string) {
  return prisma.expenseCategory.findMany({
    where: { organizationId },
    orderBy: [{ isActive: "desc" }, { name: "asc" }],
  });
}

export async function setExpenseCategoryActive(
  organizationId: string,
  categoryId: string,
  isActive: boolean,
) {
  const category = await prisma.expenseCategory.findFirst({
    where: { id: categoryId, organizationId },
    select: { id: true },
  });
  if (!category) return null;

  return prisma.expenseCategory.update({
    where: { id: category.id },
    data: { isActive },
  });
}
