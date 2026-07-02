import { getTranslations } from "next-intl/server";
import { requireOrgRole } from "@/server/context/org-context";
import { listExpenseCategories } from "@/server/repositories/expense-category.repository";
import { ExpenseCategoriesTable } from "@/components/settings/expense-categories-table";
import { AddExpenseCategoryDialog } from "@/components/settings/add-expense-category-dialog";

export default async function ExpenseCategoriesSettingsPage() {
  const ctx = await requireOrgRole("ADMIN");
  const t = await getTranslations("settings.expenseCategories");

  const categories = await listExpenseCategories(ctx.organizationId);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <AddExpenseCategoryDialog />
      </div>
      <ExpenseCategoriesTable categories={categories} />
    </div>
  );
}
