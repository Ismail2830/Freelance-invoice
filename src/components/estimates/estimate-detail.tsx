import { getLocale, getTranslations } from "next-intl/server";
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
import { EstimateStatusActions } from "@/components/estimates/estimate-status-actions";
import { Link } from "@/i18n/navigation";
import type { EstimateStatus } from "@/generated/prisma/enums";
import { Download } from "lucide-react";

export type EstimateDetailLine = {
  id: string;
  description: string;
  quantity: string;
  unitPrice: string;
  taxRateLabel: string | null;
  lineTotal: string;
};

export type EstimateDetailData = {
  id: string;
  estimateNumber: string | null;
  status: EstimateStatus;
  currency: string;
  issueDate: string;
  expiryDate: string | null;
  clientName: string;
  clientAddress: string | null;
  subtotal: string;
  taxBreakdown: { label: string; amount: string }[];
  total: string;
  notes: string | null;
  lines: EstimateDetailLine[];
  convertedInvoiceId: string | null;
};

export async function EstimateDetail({
  estimate,
}: {
  estimate: EstimateDetailData;
}) {
  const t = await getTranslations("estimates");
  const td = await getTranslations("estimates.detail");
  const locale = await getLocale();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold">
            {estimate.estimateNumber ?? `(${t("draftNumber")})`}
          </h1>
          <Badge className="mt-2">{t(`status.${estimate.status}`)}</Badge>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <a
              href={`/api/pdf/estimates/${estimate.id}?locale=${locale}`}
              target="_blank"
              rel="noreferrer"
            >
              <Download className="size-4" />
              {td("downloadPdf")}
            </a>
          </Button>
          <EstimateStatusActions
            estimateId={estimate.id}
            status={estimate.status}
            convertedInvoiceId={estimate.convertedInvoiceId}
          />
        </div>
      </div>

      {estimate.convertedInvoiceId && (
        <p className="text-sm text-muted-foreground">
          {td("alreadyConverted")}{" "}
          <Link
            href={`/invoices/${estimate.convertedInvoiceId}`}
            className="underline underline-offset-4"
          >
            {td("viewInvoice")}
          </Link>
        </p>
      )}

      <div className="grid max-w-2xl grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-muted-foreground">{td("preparedFor")}</p>
          <p className="font-medium">{estimate.clientName}</p>
          {estimate.clientAddress && (
            <p className="text-muted-foreground">{estimate.clientAddress}</p>
          )}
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

      {estimate.notes && (
        <p className="max-w-2xl text-sm text-muted-foreground">
          {estimate.notes}
        </p>
      )}
    </div>
  );
}
