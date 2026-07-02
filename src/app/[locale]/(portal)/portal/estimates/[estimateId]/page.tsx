import { notFound } from "next/navigation";
import { getCurrentPortalContext } from "@/server/context/portal-context";
import { getPortalEstimateById } from "@/server/repositories/portal.repository";
import { PortalEstimateDetail } from "@/components/portal/portal-estimate-detail";

export default async function PortalEstimateDetailPage({
  params,
}: {
  params: Promise<{ estimateId: string }>;
}) {
  const { estimateId } = await params;
  const ctx = await getCurrentPortalContext();

  const estimate = await getPortalEstimateById(ctx.accessGrants, estimateId);
  if (!estimate) notFound();

  const taxBreakdownMap = new Map<string, { label: string; amount: number }>();
  for (const line of estimate.lines) {
    const key = line.taxRate?.id ?? "none";
    const label = line.taxRate?.name ?? "—";
    const existing = taxBreakdownMap.get(key);
    taxBreakdownMap.set(key, {
      label,
      amount: (existing?.amount ?? 0) + Number(line.lineTaxAmount),
    });
  }

  return (
    <PortalEstimateDetail
      estimate={{
        id: estimate.id,
        estimateNumber: estimate.estimateNumber,
        status: estimate.status,
        currency: estimate.currency,
        issueDate: estimate.issueDate.toISOString().slice(0, 10),
        expiryDate: estimate.expiryDate
          ? estimate.expiryDate.toISOString().slice(0, 10)
          : null,
        clientName: estimate.client.displayName,
        subtotal: estimate.subtotal.toString(),
        taxBreakdown: [...taxBreakdownMap.values()].map((tax) => ({
          label: tax.label,
          amount: tax.amount.toFixed(2),
        })),
        total: estimate.total.toString(),
        lines: estimate.lines.map((line) => ({
          id: line.id,
          description: line.description,
          quantity: line.quantity.toString(),
          unitPrice: line.unitPrice.toString(),
          taxRateLabel: line.taxRate?.name ?? null,
          lineTotal: line.lineTotal.toString(),
        })),
      }}
    />
  );
}
