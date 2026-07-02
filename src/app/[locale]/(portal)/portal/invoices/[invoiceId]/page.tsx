import { notFound } from "next/navigation";
import { getCurrentPortalContext } from "@/server/context/portal-context";
import { getPortalInvoiceById } from "@/server/repositories/portal.repository";
import { getStripeConfig } from "@/server/repositories/payment-provider.repository";
import { PortalInvoiceDetail } from "@/components/portal/portal-invoice-detail";

export default async function PortalInvoiceDetailPage({
  params,
}: {
  params: Promise<{ invoiceId: string }>;
}) {
  const { invoiceId } = await params;
  const ctx = await getCurrentPortalContext();

  const invoice = await getPortalInvoiceById(ctx.accessGrants, invoiceId);
  if (!invoice) notFound();

  const stripeConfig = await getStripeConfig(invoice.organizationId);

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

  return (
    <PortalInvoiceDetail
      invoice={{
        id: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        status: invoice.status,
        currency: invoice.currency,
        issueDate: invoice.issueDate.toISOString().slice(0, 10),
        dueDate: invoice.dueDate ? invoice.dueDate.toISOString().slice(0, 10) : null,
        clientName: invoice.client.displayName,
        subtotal: invoice.subtotal.toString(),
        taxBreakdown: [...taxBreakdownMap.values()].map((tax) => ({
          label: tax.label,
          amount: tax.amount.toFixed(2),
        })),
        total: invoice.total.toString(),
        amountPaid: invoice.amountPaid.toString(),
        balanceDue: invoice.balanceDue.toString(),
        lines: invoice.lines.map((line) => ({
          id: line.id,
          description: line.description,
          quantity: line.quantity.toString(),
          unitPrice: line.unitPrice.toString(),
          taxRateLabel: line.taxRate?.name ?? null,
          lineTotal: line.lineTotal.toString(),
        })),
        stripeEnabled: Boolean(
          stripeConfig?.isEnabled && stripeConfig.encryptedSecretKey,
        ),
      }}
    />
  );
}
