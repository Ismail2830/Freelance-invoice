"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { toggleExpenseCategoryActive } from "@/actions/expense-categories";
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

export type ExpenseCategoryRow = {
  id: string;
  name: string;
  isActive: boolean;
};

export function ExpenseCategoriesTable({
  categories,
}: {
  categories: ExpenseCategoryRow[];
}) {
  const t = useTranslations("settings.expenseCategories");
  const [isPending, startTransition] = useTransition();

  if (categories.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("empty")}</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("table.name")}</TableHead>
          <TableHead>{t("table.status")}</TableHead>
          <TableHead className="text-end">{t("table.actions")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {categories.map((category) => (
          <TableRow key={category.id}>
            <TableCell className="font-medium">{category.name}</TableCell>
            <TableCell>
              <Badge variant={category.isActive ? "secondary" : "outline"}>
                {t(category.isActive ? "status.active" : "status.inactive")}
              </Badge>
            </TableCell>
            <TableCell className="text-end">
              <Button
                variant="ghost"
                size="sm"
                disabled={isPending}
                onClick={() =>
                  startTransition(() =>
                    toggleExpenseCategoryActive(category.id, !category.isActive),
                  )
                }
              >
                {t(category.isActive ? "deactivate" : "activate")}
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
