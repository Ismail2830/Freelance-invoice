import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import {
  getExpenseById,
  getExpenseFormOptions,
} from "@/server/repositories/expense.repository";
import { ExpenseForm } from "@/components/expenses/expense-form";

export default async function EditExpensePage({
  params,
}: {
  params: Promise<{ expenseId: string }>;
}) {
  const { expenseId } = await params;
  const ctx = await getCurrentOrgContext();
  const t = await getTranslations("expenses");

  const [expense, { categories, clients, taxRates }] = await Promise.all([
    getExpenseById(ctx.organizationId, expenseId),
    getExpenseFormOptions(ctx.organizationId),
  ]);

  if (!expense) notFound();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">{t("editExpense")}</h1>
      <ExpenseForm
        expense={{
          id: expense.id,
          vendorName: expense.vendorName,
          description: expense.description ?? "",
          categoryId: expense.categoryId ?? "",
          clientId: expense.clientId ?? "",
          expenseDate: expense.expenseDate.toISOString().slice(0, 10),
          currency: expense.currency,
          amount: expense.amount.toString(),
          taxRateId: expense.taxRateId ?? "",
          paymentMethod: expense.paymentMethod,
          isBillable: expense.isBillable,
          receiptUrl: expense.receiptUrl ?? "",
          notes: expense.notes ?? "",
        }}
        categories={categories}
        clients={clients}
        taxRates={taxRates}
      />
    </div>
  );
}
