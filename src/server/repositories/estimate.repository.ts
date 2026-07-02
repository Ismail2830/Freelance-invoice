import "server-only";
import { prisma } from "@/server/db/prisma";
import { computeLineAmounts, sumDecimals } from "@/lib/money";
import type { EstimateInput } from "@/lib/validations/estimate";
import type { Prisma } from "@/generated/prisma/client";
import type { EstimateStatus } from "@/generated/prisma/enums";

export function listEstimates(organizationId: string) {
  return prisma.estimate.findMany({
    where: { organizationId },
    include: { client: { select: { displayName: true } } },
    orderBy: [{ createdAt: "desc" }],
  });
}

export async function getEstimateFormOptions(organizationId: string) {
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

export function getEstimateById(organizationId: string, estimateId: string) {
  return prisma.estimate.findFirst({
    where: { id: estimateId, organizationId },
    include: {
      client: true,
      lines: {
        orderBy: { sortOrder: "asc" },
        include: { item: true, taxRate: true },
      },
    },
  });
}

async function buildLineData(organizationId: string, input: EstimateInput) {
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
    } satisfies Prisma.EstimateLineCreateManyEstimateInput;
  });

  const subtotal = sumDecimals(lines.map((l) => l.lineSubtotal));
  const taxTotal = sumDecimals(lines.map((l) => l.lineTaxAmount));
  const total = subtotal.plus(taxTotal);

  return { lines, subtotal, taxTotal, total };
}

export async function createDraftEstimate(
  organizationId: string,
  input: EstimateInput,
) {
  const { lines, subtotal, taxTotal, total } = await buildLineData(
    organizationId,
    input,
  );

  return prisma.estimate.create({
    data: {
      organizationId,
      clientId: input.clientId,
      currency: input.currency.toUpperCase(),
      issueDate: new Date(input.issueDate),
      expiryDate: input.expiryDate ? new Date(input.expiryDate) : null,
      notes: input.notes || null,
      subtotal,
      taxTotal,
      total,
      lines: { create: lines },
    },
  });
}

export async function updateDraftEstimate(
  organizationId: string,
  estimateId: string,
  input: EstimateInput,
) {
  const estimate = await prisma.estimate.findFirst({
    where: { id: estimateId, organizationId },
    select: { id: true, status: true },
  });
  if (!estimate) return null;
  if (estimate.status !== "DRAFT") {
    throw new Error("Cannot edit a finalized estimate");
  }

  const { lines, subtotal, taxTotal, total } = await buildLineData(
    organizationId,
    input,
  );

  return prisma.$transaction(async (tx) => {
    await tx.estimateLine.deleteMany({ where: { estimateId: estimate.id } });
    return tx.estimate.update({
      where: { id: estimate.id },
      data: {
        clientId: input.clientId,
        currency: input.currency.toUpperCase(),
        issueDate: new Date(input.issueDate),
        expiryDate: input.expiryDate ? new Date(input.expiryDate) : null,
        notes: input.notes || null,
        subtotal,
        taxTotal,
        total,
        lines: { create: lines },
      },
    });
  });
}

export async function setEstimateStatus(
  organizationId: string,
  estimateId: string,
  status: EstimateStatus,
) {
  const estimate = await prisma.estimate.findFirst({
    where: { id: estimateId, organizationId },
    select: { id: true },
  });
  if (!estimate) return null;

  return prisma.estimate.update({ where: { id: estimate.id }, data: { status } });
}

export async function deleteDraftEstimate(
  organizationId: string,
  estimateId: string,
) {
  const estimate = await prisma.estimate.findFirst({
    where: { id: estimateId, organizationId },
    select: { id: true, status: true },
  });
  if (!estimate || estimate.status !== "DRAFT") return null;

  await prisma.estimate.delete({ where: { id: estimate.id } });
  return true;
}

export async function convertEstimateToInvoice(
  organizationId: string,
  estimateId: string,
) {
  const estimate = await prisma.estimate.findFirst({
    where: { id: estimateId, organizationId },
    include: { lines: true },
  });

  if (!estimate) return null;
  if (estimate.convertedInvoiceId) {
    throw new Error("Estimate already converted to an invoice");
  }

  const invoice = await prisma.$transaction(async (tx) => {
    const newInvoice = await tx.invoice.create({
      data: {
        organizationId,
        clientId: estimate.clientId,
        currency: estimate.currency,
        issueDate: new Date(),
        subtotal: estimate.subtotal,
        taxTotal: estimate.taxTotal,
        total: estimate.total,
        balanceDue: estimate.total,
        notes: estimate.notes,
        lines: {
          create: estimate.lines.map((line) => ({
            itemId: line.itemId,
            description: line.description,
            quantity: line.quantity,
            unitPrice: line.unitPrice,
            taxRateId: line.taxRateId,
            lineSubtotal: line.lineSubtotal,
            lineTaxAmount: line.lineTaxAmount,
            lineTotal: line.lineTotal,
            sortOrder: line.sortOrder,
          })),
        },
      },
    });

    await tx.estimate.update({
      where: { id: estimate.id },
      data: { convertedInvoiceId: newInvoice.id, status: "CONVERTED" },
    });

    return newInvoice;
  });

  return invoice;
}
