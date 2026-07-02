import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import {
  getEstimateById,
  getEstimateFormOptions,
} from "@/server/repositories/estimate.repository";
import { EstimateForm } from "@/components/estimates/estimate-form";
import { EstimateDetail } from "@/components/estimates/estimate-detail";
import { FinalizeEstimateButton } from "@/components/estimates/finalize-estimate-button";
import { DeleteDraftEstimateButton } from "@/components/estimates/delete-draft-estimate-button";

export default async function EstimateDetailPage({
  params,
}: {
  params: Promise<{ estimateId: string }>;
}) {
  const { estimateId } = await params;
  const ctx = await getCurrentOrgContext();
  const t = await getTranslations("estimates");

  const estimate = await getEstimateById(ctx.organizationId, estimateId);
  if (!estimate) notFound();

  if (estimate.status === "DRAFT") {
    const { clients, items, taxRates } = await getEstimateFormOptions(
      ctx.organizationId,
    );

    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">{t("editEstimate")}</h1>
          <div className="flex gap-2">
            <DeleteDraftEstimateButton estimateId={estimate.id} />
            <FinalizeEstimateButton estimateId={estimate.id} />
          </div>
        </div>
        <EstimateForm
          estimate={{
            id: estimate.id,
            clientId: estimate.clientId,
            currency: estimate.currency,
            issueDate: estimate.issueDate.toISOString().slice(0, 10),
            expiryDate: estimate.expiryDate
              ? estimate.expiryDate.toISOString().slice(0, 10)
              : "",
            notes: estimate.notes ?? "",
            lines: estimate.lines.map((line) => ({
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
    <EstimateDetail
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
        clientAddress: estimate.client.addressLine1,
        subtotal: estimate.subtotal.toString(),
        taxBreakdown: [...taxBreakdownMap.values()].map((tax) => ({
          label: tax.label,
          amount: tax.amount.toFixed(2),
        })),
        total: estimate.total.toString(),
        notes: estimate.notes,
        lines: estimate.lines.map((line) => ({
          id: line.id,
          description: line.description,
          quantity: line.quantity.toString(),
          unitPrice: line.unitPrice.toString(),
          taxRateLabel: line.taxRate?.name ?? null,
          lineTotal: line.lineTotal.toString(),
        })),
        convertedInvoiceId: estimate.convertedInvoiceId,
      }}
    />
  );
}
