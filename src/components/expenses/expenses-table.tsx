"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { deleteExpenseAction } from "@/actions/expenses";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export type ExpenseRow = {
  id: string;
  vendorName: string;
  categoryName: string | null;
  clientName: string | null;
  expenseDate: string;
  totalAmount: string;
  currency: string;
  isBillable: boolean;
};

export function ExpensesTable({ expenses }: { expenses: ExpenseRow[] }) {
  const t = useTranslations("expenses");
  const [isPending, startTransition] = useTransition();

  if (expenses.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("empty")}</p>;
  }

  function onDelete(id: string) {
    if (!window.confirm(t("deleteConfirm"))) return;
    startTransition(() => deleteExpenseAction(id));
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("table.vendor")}</TableHead>
          <TableHead>{t("table.category")}</TableHead>
          <TableHead>{t("table.date")}</TableHead>
          <TableHead className="text-end">{t("table.total")}</TableHead>
          <TableHead>{t("table.billable")}</TableHead>
          <TableHead className="text-end">{t("table.actions")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {expenses.map((expense) => (
          <TableRow key={expense.id}>
            <TableCell>
              <Link
                href={`/expenses/${expense.id}`}
                className="font-medium underline-offset-4 hover:underline"
              >
                {expense.vendorName}
              </Link>
            </TableCell>
            <TableCell>{expense.categoryName ?? "—"}</TableCell>
            <TableCell>{expense.expenseDate}</TableCell>
            <TableCell className="text-end tabular-nums">
              {expense.totalAmount} {expense.currency}
            </TableCell>
            <TableCell>
              {expense.isBillable && (
                <Badge variant="secondary">{t("table.billableYes")}</Badge>
              )}
            </TableCell>
            <TableCell className="text-end">
              <div className="flex justify-end gap-2">
                <Button variant="ghost" size="sm" asChild>
                  <Link href={`/expenses/${expense.id}`}>{t("actions.edit")}</Link>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={isPending}
                  onClick={() => onDelete(expense.id)}
                >
                  {t("actions.delete")}
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
