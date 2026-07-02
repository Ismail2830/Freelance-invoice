"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { toggleItemActive } from "@/actions/items";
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

export type ItemRow = {
  id: string;
  name: string;
  sku: string | null;
  unitPrice: string;
  currency: string;
  taxRateLabel: string | null;
  isActive: boolean;
};

export function ItemsTable({ items }: { items: ItemRow[] }) {
  const t = useTranslations("items");
  const [isPending, startTransition] = useTransition();

  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("empty")}</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("table.name")}</TableHead>
          <TableHead>{t("table.sku")}</TableHead>
          <TableHead>{t("table.unitPrice")}</TableHead>
          <TableHead>{t("table.taxRate")}</TableHead>
          <TableHead>{t("table.status")}</TableHead>
          <TableHead className="text-end">{t("table.actions")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <TableRow key={item.id}>
            <TableCell>
              <Link
                href={`/items/${item.id}`}
                className="font-medium underline-offset-4 hover:underline"
              >
                {item.name}
              </Link>
            </TableCell>
            <TableCell>{item.sku ?? "—"}</TableCell>
            <TableCell>
              {item.unitPrice} {item.currency}
            </TableCell>
            <TableCell>{item.taxRateLabel ?? "—"}</TableCell>
            <TableCell>
              <Badge variant={item.isActive ? "secondary" : "outline"}>
                {t(item.isActive ? "status.active" : "status.inactive")}
              </Badge>
            </TableCell>
            <TableCell className="text-end">
              <div className="flex justify-end gap-2">
                <Button variant="ghost" size="sm" asChild>
                  <Link href={`/items/${item.id}`}>{t("actions.edit")}</Link>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={isPending}
                  onClick={() =>
                    startTransition(() => toggleItemActive(item.id, !item.isActive))
                  }
                >
                  {t(item.isActive ? "actions.deactivate" : "actions.activate")}
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
