import { getTranslations } from "next-intl/server";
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
import { PortalEstimateActions } from "@/components/portal/portal-estimate-actions";
import type { EstimateStatus } from "@/generated/prisma/enums";
import { Download } from "lucide-react";

export type PortalEstimateDetailData = {
  id: string;
  estimateNumber: string | null;
  status: EstimateStatus;
  currency: string;
  issueDate: string;
  expiryDate: string | null;
  clientName: string;
  subtotal: string;
  taxBreakdown: { label: string; amount: string }[];
  total: string;
  lines: {
    id: string;
    description: string;
    quantity: string;
    unitPrice: string;
    taxRateLabel: string | null;
    lineTotal: string;
  }[];
};

export async function PortalEstimateDetail({
  estimate,
}: {
  estimate: PortalEstimateDetailData;
}) {
  const t = await getTranslations("estimates");
  const td = await getTranslations("estimates.detail");
  const tp = await getTranslations("portal.estimate");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{estimate.estimateNumber}</h1>
          <Badge className="mt-2">{t(`status.${estimate.status}`)}</Badge>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <a
              href={`/api/pdf/estimates/${estimate.id}`}
              target="_blank"
              rel="noreferrer"
            >
              <Download className="size-4" />
              {td("downloadPdf")}
            </a>
          </Button>
          {estimate.status === "SENT" && (
            <PortalEstimateActions estimateId={estimate.id} />
          )}
        </div>
      </div>

      <div className="grid max-w-2xl grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-muted-foreground">{tp("preparedFor")}</p>
          <p className="font-medium">{estimate.clientName}</p>
        </div>
        <div className="flex flex-col gap-1">
          <div className="flex justify-between">
            <span className="text-muted-foreground">{td("issueDate")}</span>
            <span>{estimate.issueDate}</span>
          </div>
          {estimate.expiryDate && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">{td("expiryDate")}</span>
              <span>{estimate.expiryDate}</span>
            </div>
          )}
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("form.description")}</TableHead>
            <TableHead className="w-24">{t("form.quantity")}</TableHead>
            <TableHead className="w-32">{t("form.unitPrice")}</TableHead>
            <TableHead className="w-40">{t("form.taxRate")}</TableHead>
            <TableHead className="w-28 text-end">{t("form.lineTotal")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {estimate.lines.map((line) => (
            <TableRow key={line.id}>
              <TableCell>{line.description}</TableCell>
              <TableCell>{line.quantity}</TableCell>
              <TableCell>{line.unitPrice}</TableCell>
              <TableCell>{line.taxRateLabel ?? "—"}</TableCell>
              <TableCell className="text-end tabular-nums">
                {line.lineTotal}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <div className="flex max-w-sm flex-col gap-1 self-end text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">{td("subtotal")}</span>
          <span className="tabular-nums">
            {estimate.subtotal} {estimate.currency}
          </span>
        </div>
        {estimate.taxBreakdown.map((tax, index) => (
          <div key={index} className="flex justify-between text-muted-foreground">
            <span>{tax.label}</span>
            <span className="tabular-nums">
              {tax.amount} {estimate.currency}
            </span>
          </div>
        ))}
        <div className="flex justify-between border-t pt-1 font-semibold">
          <span>{td("total")}</span>
          <span className="tabular-nums">
            {estimate.total} {estimate.currency}
          </span>
        </div>
      </div>
    </div>
  );
}
