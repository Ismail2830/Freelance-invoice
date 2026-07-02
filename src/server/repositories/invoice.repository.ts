import "server-only";
import { prisma } from "@/server/db/prisma";
import { computeLineAmounts, sumDecimals } from "@/lib/money";
import type { InvoiceInput } from "@/lib/validations/invoice";
import type { Prisma } from "@/generated/prisma/client";

export function listInvoices(organizationId: string) {
  return prisma.invoice.findMany({
    where: { organizationId },
    include: { client: { select: { displayName: true } } },
    orderBy: [{ createdAt: "desc" }],
  });
}

export async function getInvoiceFormOptions(organizationId: string) {
  const [clients, items, taxRates] = await Promise.all([
    prisma.client.findMany({
      where: { organizationId, isActive: true },
      select: { id: true, displayName: true },
      orderBy: { displayName: "asc" },
    }),
    prisma.item.findMany({
      where: { organizationId, isActive: true },
      select: { id: true, name: true, unitPrice: true, defaultTaxRateId: true },
      orderBy: { name: "asc" },
    }),
    prisma.taxRate.findMany({
      where: { organizationId, isActive: true },
      select: { id: true, name: true, rate: true, isExempt: true },
      orderBy: { rate: "desc" },
    }),
  ]);

  return {
    clients,
    items: items.map((item) => ({
      ...item,
      unitPrice: item.unitPrice.toString(),
    })),
    taxRates: taxRates.map((rate) => ({ ...rate, rate: rate.rate.toString() })),
  };
}

export function getInvoiceById(organizationId: string, invoiceId: string) {
  return prisma.invoice.findFirst({
    where: { id: invoiceId, organizationId },
    include: {
      client: true,
      lines: {
        orderBy: { sortOrder: "asc" },
        include: { item: true, taxRate: true },
      },
    },
  });
}

async function buildLineData(organizationId: string, input: InvoiceInput) {
  const taxRates = await prisma.taxRate.findMany({ where: { organizationId } });
  const rateMap = new Map(taxRates.map((rate) => [rate.id, rate]));

  const lines = input.lines.map((line, index) => {
    const taxRate = line.taxRateId ? rateMap.get(line.taxRateId) : undefined;
    const ratePercent = taxRate && !taxRate.isExempt ? taxRate.rate.toString() : 0;
    const { lineSubtotal, lineTaxAmount, lineTotal } = computeLineAmounts(
      line.quantity,
      line.unitPrice,
      ratePercent,
    );

    return {
      itemId: line.itemId || null,
      description: line.description,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      taxRateId: line.taxRateId || null,
      lineSubtotal,
      lineTaxAmount,
      lineTotal,
      sortOrder: index,
    } satisfies Prisma.InvoiceLineCreateManyInvoiceInput;
  });

  const subtotal = sumDecimals(lines.map((l) => l.lineSubtotal));
  const taxTotal = sumDecimals(lines.map((l) => l.lineTaxAmount));
  const total = subtotal.plus(taxTotal);

  return { lines, subtotal, taxTotal, total };
}

export async function createDraftInvoice(
  organizationId: string,
  input: InvoiceInput,
) {
  const { lines, subtotal, taxTotal, total } = await buildLineData(
    organizationId,
    input,
  );

  return prisma.invoice.create({
    data: {
      organizationId,
      clientId: input.clientId,
      currency: input.currency.toUpperCase(),
      issueDate: new Date(input.issueDate),
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
      notes: input.notes || null,
      termsAndConditions: input.termsAndConditions || null,
      subtotal,
      taxTotal,
      total,
      balanceDue: total,
      lines: { create: lines },
    },
  });
}

export async function updateDraftInvoice(
  organizationId: string,
  invoiceId: string,
  input: InvoiceInput,
) {
  const invoice = await prisma.invoice.findFirst({
    where: { id: invoiceId, organizationId },
    select: { id: true, finalizedAt: true },
  });
  if (!invoice) return null;
  if (invoice.finalizedAt) {
    throw new Error("Cannot edit a finalized invoice");
  }

  const { lines, subtotal, taxTotal, total } = await buildLineData(
    organizationId,
    input,
  );

  return prisma.$transaction(async (tx) => {
    await tx.invoiceLine.deleteMany({ where: { invoiceId: invoice.id } });
    return tx.invoice.update({
      where: { id: invoice.id },
      data: {
        clientId: input.clientId,
        currency: input.currency.toUpperCase(),
        issueDate: new Date(input.issueDate),
        dueDate: input.dueDate ? new Date(input.dueDate) : null,
        notes: input.notes || null,
        termsAndConditions: input.termsAndConditions || null,
        subtotal,
        taxTotal,
        total,
        balanceDue: total,
        lines: { create: lines },
      },
    });
  });
}

export async function voidInvoice(
  organizationId: string,
  invoiceId: string,
  reason: string,
) {
  const invoice = await prisma.invoice.findFirst({
    where: { id: invoiceId, organizationId },
    select: { id: true, status: true },
  });
  if (!invoice || invoice.status === "VOID") return null;

  return prisma.invoice.update({
    where: { id: invoice.id },
    data: { status: "VOID", voidedAt: new Date(), voidReason: reason },
  });
}

export async function deleteDraftInvoice(
  organizationId: string,
  invoiceId: string,
) {
  const invoice = await prisma.invoice.findFirst({
    where: { id: invoiceId, organizationId },
    select: { id: true, finalizedAt: true },
  });
  if (!invoice || invoice.finalizedAt) return null;

  await prisma.invoice.delete({ where: { id: invoice.id } });
  return true;
}
