import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import {
  getInvoiceById,
  getInvoiceFormOptions,
} from "@/server/repositories/invoice.repository";
import { listPaymentsForInvoice } from "@/server/repositories/payment.repository";
import { getStripeConfig } from "@/server/repositories/payment-provider.repository";
import { InvoiceForm } from "@/components/invoices/invoice-form";
import { InvoiceDetail } from "@/components/invoices/invoice-detail";
import { FinalizeInvoiceButton } from "@/components/invoices/finalize-invoice-button";
import { DeleteDraftButton } from "@/components/invoices/delete-draft-button";

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ invoiceId: string }>;
}) {
  const { invoiceId } = await params;
  const ctx = await getCurrentOrgContext();
  const t = await getTranslations("invoices");

  const invoice = await getInvoiceById(ctx.organizationId, invoiceId);
  if (!invoice) notFound();

  if (invoice.status === "DRAFT") {
    const { clients, items, taxRates } = await getInvoiceFormOptions(
      ctx.organizationId,
    );

    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">{t("editInvoice")}</h1>
          <div className="flex gap-2">
            <DeleteDraftButton invoiceId={invoice.id} />
            <FinalizeInvoiceButton invoiceId={invoice.id} />
          </div>
        </div>
        <InvoiceForm
          invoice={{
            id: invoice.id,
            clientId: invoice.clientId,
            currency: invoice.currency,
            issueDate: invoice.issueDate.toISOString().slice(0, 10),
            dueDate: invoice.dueDate
              ? invoice.dueDate.toISOString().slice(0, 10)
              : "",
            notes: invoice.notes ?? "",
            termsAndConditions: invoice.termsAndConditions ?? "",
            lines: invoice.lines.map((line) => ({
              key: line.id,
              itemId: line.itemId ?? "",
              description: line.description,
              quantity: line.quantity.toString(),
              unitPrice: line.unitPrice.toString(),
              taxRateId: line.taxRateId ?? "",
            })),
          }}
          clients={clients}
          items={items}
          taxRates={taxRates}
        />
      </div>
    );
  }

  const taxBreakdownMap = new Map<string, { label: string; amount: number }>();
  for (const line of invoice.lines) {
    const key = line.taxRate?.id ?? "none";
    const label = line.taxRate?.name ?? "—";
    const existing = taxBreakdownMap.get(key);
    taxBreakdownMap.set(key, {
      label,
      amount: (existing?.amount ?? 0) + Number(line.lineTaxAmount),
    });
  }

  const [payments, stripeConfig] = await Promise.all([
    listPaymentsForInvoice(ctx.organizationId, invoice.id),
    getStripeConfig(ctx.organizationId),
  ]);

  return (
    <InvoiceDetail
      invoice={{
        id: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        status: invoice.status,
        currency: invoice.currency,
        issueDate: invoice.issueDate.toISOString().slice(0, 10),
        dueDate: invoice.dueDate
          ? invoice.dueDate.toISOString().slice(0, 10)
          : null,
        clientName: invoice.client.displayName,
        clientAddress: invoice.client.addressLine1,
        subtotal: invoice.subtotal.toString(),
        taxBreakdown: [...taxBreakdownMap.values()].map((tax) => ({
          label: tax.label,
          amount: tax.amount.toFixed(2),
        })),
        total: invoice.total.toString(),
        amountPaid: invoice.amountPaid.toString(),
        balanceDue: invoice.balanceDue.toString(),
        notes: invoice.notes,
        lines: invoice.lines.map((line) => ({
          id: line.id,
          description: line.description,
          quantity: line.quantity.toString(),
          unitPrice: line.unitPrice.toString(),
          taxRateLabel: line.taxRate?.name ?? null,
          lineTotal: line.lineTotal.toString(),
        })),
        payments: payments.map((payment) => ({
          id: payment.id,
          amount: payment.amount.toString(),
          method: payment.method,
          paidAt: payment.paidAt.toISOString().slice(0, 10),
          reference: payment.reference,
        })),
        stripeEnabled: Boolean(
          stripeConfig?.isEnabled && stripeConfig.encryptedSecretKey,
        ),
      }}
    />
  );
}
