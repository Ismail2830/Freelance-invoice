"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { setDefaultTaxRate, toggleTaxRateActive } from "@/actions/tax-rates";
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

export type TaxRateRow = {
  id: string;
  name: string;
  rate: string;
  isExempt: boolean;
  isDefault: boolean;
  isActive: boolean;
};

export function TaxRatesTable({ taxRates }: { taxRates: TaxRateRow[] }) {
  const t = useTranslations("settings.taxRates");
  const [isPending, startTransition] = useTransition();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("table.name")}</TableHead>
          <TableHead>{t("table.rate")}</TableHead>
          <TableHead>{t("table.default")}</TableHead>
          <TableHead>{t("table.status")}</TableHead>
          <TableHead className="text-end">{t("table.actions")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {taxRates.map((taxRate) => (
          <TableRow key={taxRate.id}>
            <TableCell className="font-medium">{taxRate.name}</TableCell>
            <TableCell>{taxRate.isExempt ? "0%" : `${taxRate.rate}%`}</TableCell>
            <TableCell>
              {taxRate.isDefault && <Badge variant="secondary">{t("isDefault")}</Badge>}
            </TableCell>
            <TableCell>
              <Badge variant={taxRate.isActive ? "secondary" : "outline"}>
                {t(taxRate.isActive ? "status.active" : "status.inactive")}
              </Badge>
            </TableCell>
            <TableCell className="text-end">
              <div className="flex justify-end gap-2">
                {!taxRate.isDefault && (
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={isPending}
                    onClick={() =>
                      startTransition(() => setDefaultTaxRate(taxRate.id))
                    }
                  >
                    {t("setDefault")}
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={isPending}
                  onClick={() =>
                    startTransition(() =>
                      toggleTaxRateActive(taxRate.id, !taxRate.isActive),
                    )
                  }
                >
                  {t(taxRate.isActive ? "deactivate" : "activate")}
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
