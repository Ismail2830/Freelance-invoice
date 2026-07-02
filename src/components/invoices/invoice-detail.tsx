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
import { VoidInvoiceDialog } from "@/components/invoices/void-invoice-dialog";
import { RecordPaymentDialog } from "@/components/invoices/record-payment-dialog";
import { PayOnlineButton } from "@/components/invoices/pay-online-button";
import { SendReminderButton } from "@/components/invoices/send-reminder-button";
import type { InvoiceStatus, PaymentMethod } from "@/generated/prisma/enums";
import { Download } from "lucide-react";

export type InvoiceDetailLine = {
  id: string;
  description: string;
  quantity: string;
  unitPrice: string;
  taxRateLabel: string | null;
  lineTotal: string;
};

export type InvoiceDetailPayment = {
  id: string;
  amount: string;
  method: PaymentMethod;
  paidAt: string;
  reference: string | null;
};

export type InvoiceDetailData = {
  id: string;
  invoiceNumber: string | null;
  status: InvoiceStatus;
  currency: string;
  issueDate: string;
  dueDate: string | null;
  clientName: string;
  clientAddress: string | null;
  subtotal: string;
  taxBreakdown: { label: string; amount: string }[];
  total: string;
  amountPaid: string;
  balanceDue: string;
  notes: string | null;
  lines: InvoiceDetailLine[];
  payments: InvoiceDetailPayment[];
  stripeEnabled: boolean;
};

export async function InvoiceDetail({ invoice }: { invoice: InvoiceDetailData }) {
  const t = await getTranslations("invoices");
  const td = await getTranslations("invoices.detail");
  const tp = await getTranslations("invoices.payments");
  const locale = await getLocale();

  const canVoid = invoice.status !== "VOID";
  const canRecordPayment =
    invoice.status !== "VOID" && Number(invoice.balanceDue) > 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold">
            {invoice.invoiceNumber ?? `(${t("draftNumber")})`}
          </h1>
          <Badge className="mt-2">{t(`status.${invoice.status}`)}</Badge>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <a
              href={`/api/pdf/invoices/${invoice.id}?locale=${locale}`}
              target="_blank"
              rel="noreferrer"
            >
              <Download className="size-4" />
              {td("downloadPdf")}
            </a>
          </Button>
          {canRecordPayment && invoice.stripeEnabled && (
            <PayOnlineButton
              invoiceId={invoice.id}
            />
          )}
          {canRecordPayment && (
            <RecordPaymentDialog
              invoiceId={invoice.id}
              currency={invoice.currency}
              balanceDue={invoice.balanceDue}
            />
          )}
          {canRecordPayment && invoice.dueDate && (
            <SendReminderButton invoiceId={invoice.id} />
          )}
          {canVoid && <VoidInvoiceDialog invoiceId={invoice.id} />}
        </div>
      </div>

      <div className="grid max-w-2xl grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-muted-foreground">{td("billTo")}</p>
          <p className="font-medium">{invoice.clientName}</p>
          {invoice.clientAddress && (
            <p className="text-muted-foreground">{invoice.clientAddress}</p>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <div className="flex justify-between">
            <span className="text-muted-foreground">{td("issueDate")}</span>
            <span>{invoice.issueDate}</span>
          </div>
          {invoice.dueDate && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">{td("dueDate")}</span>
              <span>{invoice.dueDate}</span>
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
          {invoice.lines.map((line) => (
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
            {invoice.subtotal} {invoice.currency}
          </span>
        </div>
        {invoice.taxBreakdown.map((tax, index) => (
          <div key={index} className="flex justify-between text-muted-foreground">
            <span>{tax.label}</span>
            <span className="tabular-nums">
              {tax.amount} {invoice.currency}
            </span>
          </div>
        ))}
        <div className="flex justify-between border-t pt-1 font-semibold">
          <span>{td("total")}</span>
          <span className="tabular-nums">
            {invoice.total} {invoice.currency}
          </span>
        </div>
        <div className="flex justify-between text-muted-foreground">
          <span>{td("amountPaid")}</span>
          <span className="tabular-nums">
            {invoice.amountPaid} {invoice.currency}
          </span>
        </div>
        <div className="flex justify-between font-semibold">
          <span>{td("balanceDue")}</span>
          <span className="tabular-nums">
            {invoice.balanceDue} {invoice.currency}
          </span>
        </div>
      </div>

      {invoice.payments.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-muted-foreground">
            {tp("history")}
          </h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{tp("paidAt")}</TableHead>
                <TableHead>{tp("method")}</TableHead>
                <TableHead>{tp("reference")}</TableHead>
                <TableHead className="text-end">{tp("amount")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoice.payments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell>{payment.paidAt}</TableCell>
                  <TableCell>{tp(`method_.${payment.method}`)}</TableCell>
                  <TableCell>{payment.reference ?? "—"}</TableCell>
                  <TableCell className="text-end tabular-nums">
                    {payment.amount} {invoice.currency}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {invoice.notes && (
        <p className="max-w-2xl text-sm text-muted-foreground">{invoice.notes}</p>
      )}
    </div>
  );
}
