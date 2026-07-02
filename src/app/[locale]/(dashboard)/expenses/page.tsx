import { getTranslations } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import { listExpenses } from "@/server/repositories/expense.repository";
import { sumDecimals } from "@/lib/money";
import { ExpensesTable, type ExpenseRow } from "@/components/expenses/expenses-table";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { Plus } from "lucide-react";

export default async function ExpensesPage() {
  const ctx = await getCurrentOrgContext();
  const t = await getTranslations("expenses");

  const expenses = await listExpenses(ctx.organizationId);
  const rows: ExpenseRow[] = expenses.map((expense) => ({
    id: expense.id,
    vendorName: expense.vendorName,
    categoryName: expense.category?.name ?? null,
    clientName: expense.client?.displayName ?? null,
    expenseDate: expense.expenseDate.toISOString().slice(0, 10),
    totalAmount: expense.totalAmount.toString(),
    currency: expense.currency,
    isBillable: expense.isBillable,
  }));

  const total = sumDecimals(expenses.map((expense) => expense.totalAmount));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <Button asChild size="sm">
          <Link href="/expenses/new">
            <Plus className="size-4" />
            {t("newExpense")}
          </Link>
        </Button>
      </div>
      {expenses.length > 0 && (
        <p className="text-sm text-muted-foreground">
          {t("totalLabel")}{" "}
          <span className="font-semibold text-foreground tabular-nums">
            {total.toFixed(2)} MAD
          </span>
        </p>
      )}
      <ExpensesTable expenses={rows} />
    </div>
  );
}
