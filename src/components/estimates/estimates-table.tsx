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
import type { EstimateStatus } from "@/generated/prisma/enums";

const STATUS_VARIANT: Record<EstimateStatus, "secondary" | "outline" | "default" | "destructive"> = {
  DRAFT: "outline",
  SENT: "secondary",
  ACCEPTED: "default",
  DECLINED: "destructive",
  EXPIRED: "outline",
  CONVERTED: "secondary",
};

export type EstimateRow = {
  id: string;
  estimateNumber: string | null;
  clientName: string;
  issueDate: string;
  total: string;
  currency: string;
  status: EstimateStatus;
};

export function EstimatesTable({ estimates }: { estimates: EstimateRow[] }) {
  const t = useTranslations("estimates");

  if (estimates.length === 0) {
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
        {estimates.map((estimate) => (
          <TableRow key={estimate.id}>
            <TableCell>
              <Link
                href={`/estimates/${estimate.id}`}
                className="font-medium underline-offset-4 hover:underline"
              >
                {estimate.estimateNumber ?? `(${t("draftNumber")})`}
              </Link>
            </TableCell>
            <TableCell>{estimate.clientName}</TableCell>
            <TableCell>{estimate.issueDate}</TableCell>
            <TableCell className="text-end tabular-nums">
              {estimate.total} {estimate.currency}
            </TableCell>
            <TableCell>
              <Badge variant={STATUS_VARIANT[estimate.status]}>
                {t(`status.${estimate.status}`)}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
