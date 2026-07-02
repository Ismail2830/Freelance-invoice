import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { prisma } from "@/server/db/prisma";
import { getInvoiceById } from "@/server/repositories/invoice.repository";
import { InvoicePdfDocument } from "@/server/pdf/invoice-pdf";
import { resolveOrganizationIdForDocument } from "@/server/pdf/resolve-document-access";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ invoiceId: string }> },
) {
  const { invoiceId } = await params;

  const organizationId = await resolveOrganizationIdForDocument(
    "invoice",
    invoiceId,
  );
  if (!organizationId) {
    return new NextResponse("Unauthorized", { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const locale = searchParams.get("locale") === "ar" ? "ar" : "fr";

  const invoice = await getInvoiceById(organizationId, invoiceId);
  if (!invoice) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const organization = await prisma.organization.findUniqueOrThrow({
    where: { id: organizationId },
  });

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

  const buffer = await renderToBuffer(
    <InvoicePdfDocument
      invoice={{
        invoiceNumber: invoice.invoiceNumber,
        currency: invoice.currency,
        issueDate: invoice.issueDate.toISOString().slice(0, 10),
        dueDate: invoice.dueDate
          ? invoice.dueDate.toISOString().slice(0, 10)
          : null,
        clientName: invoice.client.displayName,
        clientAddress: invoice.client.addressLine1,
        clientIce: invoice.client.ice,
        subtotal: invoice.subtotal.toString(),
        taxBreakdown: [...taxBreakdownMap.values()].map((tax) => ({
          label: tax.label,
          amount: tax.amount.toFixed(2),
        })),
        total: invoice.total.toString(),
        notes: invoice.notes,
        lines: invoice.lines.map((line) => ({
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
      "Content-Disposition": `inline; filename="${invoice.invoiceNumber ?? "draft"}.pdf"`,
    },
  });
}
