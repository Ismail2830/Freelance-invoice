import { getTranslations } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import { getExpenseFormOptions } from "@/server/repositories/expense.repository";
import { ExpenseForm } from "@/components/expenses/expense-form";

export default async function NewExpensePage() {
  const ctx = await getCurrentOrgContext();
  const t = await getTranslations("expenses");
  const { categories, clients, taxRates } = await getExpenseFormOptions(
    ctx.organizationId,
  );

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">{t("newExpense")}</h1>
      <ExpenseForm categories={categories} clients={clients} taxRates={taxRates} />
    </div>
  );
}
