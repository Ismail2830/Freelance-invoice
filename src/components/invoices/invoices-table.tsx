"use client";

import { useTranslations } from "next-intl";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import type { InvoiceStatus } from "@/generated/prisma/enums";

const STATUS_VARIANT: Record<InvoiceStatus, "secondary" | "outline" | "default" | "destructive"> = {
  DRAFT: "outline",
  SENT: "secondary",
  VIEWED: "secondary",
  PARTIAL: "default",
  PAID: "default",
  OVERDUE: "destructive",
  VOID: "outline",
};

export type InvoiceRow = {
  id: string;
  invoiceNumber: string | null;
  clientName: string;
  issueDate: string;
  total: string;
  currency: string;
  status: InvoiceStatus;
};

export function InvoicesTable({ invoices }: { invoices: InvoiceRow[] }) {
  const t = useTranslations("invoices");

  if (invoices.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("empty")}</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("table.number")}</TableHead>
          <TableHead>{t("table.client")}</TableHead>
          <TableHead>{t("table.issueDate")}</TableHead>
          <TableHead className="text-end">{t("table.total")}</TableHead>
          <TableHead>{t("table.status")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map((invoice) => (
          <TableRow key={invoice.id}>
            <TableCell>
              <Link
                href={`/invoices/${invoice.id}`}
                className="font-medium underline-offset-4 hover:underline"
              >
                {invoice.invoiceNumber ?? `(${t("draftNumber")})`}
              </Link>
            </TableCell>
            <TableCell>{invoice.clientName}</TableCell>
            <TableCell>{invoice.issueDate}</TableCell>
            <TableCell className="text-end tabular-nums">
              {invoice.total} {invoice.currency}
            </TableCell>
            <TableCell>
              <Badge variant={STATUS_VARIANT[invoice.status]}>
                {t(`status.${invoice.status}`)}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
