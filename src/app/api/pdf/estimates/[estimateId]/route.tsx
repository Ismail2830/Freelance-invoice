import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { prisma } from "@/server/db/prisma";
import { getEstimateById } from "@/server/repositories/estimate.repository";
import { EstimatePdfDocument } from "@/server/pdf/estimate-pdf";
import { resolveOrganizationIdForDocument } from "@/server/pdf/resolve-document-access";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ estimateId: string }> },
) {
  const { estimateId } = await params;

  const organizationId = await resolveOrganizationIdForDocument(
    "estimate",
    estimateId,
  );
  if (!organizationId) {
    return new NextResponse("Unauthorized", { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const locale = searchParams.get("locale") === "ar" ? "ar" : "fr";

  const estimate = await getEstimateById(organizationId, estimateId);
  if (!estimate) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const organization = await prisma.organization.findUniqueOrThrow({
    where: { id: organizationId },
  });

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

  const buffer = await renderToBuffer(
    <EstimatePdfDocument
      estimate={{
        estimateNumber: estimate.estimateNumber,
        currency: estimate.currency,
        issueDate: estimate.issueDate.toISOString().slice(0, 10),
        expiryDate: estimate.expiryDate
          ? estimate.expiryDate.toISOString().slice(0, 10)
          : null,
        clientName: estimate.client.displayName,
        clientAddress: estimate.client.addressLine1,
        clientIce: estimate.client.ice,
        subtotal: estimate.subtotal.toString(),
        taxBreakdown: [...taxBreakdownMap.values()].map((tax) => ({
          label: tax.label,
          amount: tax.amount.toFixed(2),
        })),
        total: estimate.total.toString(),
        notes: estimate.notes,
        lines: estimate.lines.map((line) => ({
          description: line.description,
          quantity: line.quantity.toString(),
          unitPrice: line.unitPrice.toString(),
          taxLabel: line.taxRate?.name ?? null,
          lineTotal: line.lineTotal.toString(),
        })),
        organization: {
          name: organization.name,
          addressLine1: organization.addressLine1,
          city: organization.city,
          ice: organization.ice,
          rc: organization.rc,
          ifiscal: organization.ifiscal,
          patente: organization.patente,
          cnss: organization.cnss,
        },
      }}
      locale={locale}
    />,
  );

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${estimate.estimateNumber ?? "draft"}.pdf"`,
    },
  });
}
