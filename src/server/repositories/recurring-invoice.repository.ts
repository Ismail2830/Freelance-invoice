import "server-only";
import { prisma } from "@/server/db/prisma";
import type { RecurringInvoiceInput } from "@/lib/validations/recurring-invoice";
import type { Prisma } from "@/generated/prisma/client";

export function listRecurringProfiles(organizationId: string) {
  return prisma.recurringInvoiceProfile.findMany({
    where: { organizationId },
    include: {
      client: { select: { displayName: true } },
      lines: { include: { taxRate: true } },
    },
    orderBy: [{ createdAt: "desc" }],
  });
}

export async function getRecurringProfileFormOptions(organizationId: string) {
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

export function getRecurringProfileById(
  organizationId: string,
  profileId: string,
) {
  return prisma.recurringInvoiceProfile.findFirst({
    where: { id: profileId, organizationId },
    include: {
      client: true,
      lines: {
        orderBy: { sortOrder: "asc" },
        include: { item: true, taxRate: true },
      },
      generatedInvoices: {
        select: {
          id: true,
          invoiceNumber: true,
          status: true,
          issueDate: true,
          total: true,
        },
        orderBy: { issueDate: "desc" },
      },
    },
  });
}

function buildLineData(input: RecurringInvoiceInput) {
  return input.lines.map((line, index) => ({
    itemId: line.itemId || null,
    description: line.description,
    quantity: line.quantity,
    unitPrice: line.unitPrice,
    taxRateId: line.taxRateId || null,
    sortOrder: index,
  })) satisfies Prisma.RecurringInvoiceLineCreateManyProfileInput[];
}

export function createRecurringProfile(
  organizationId: string,
  input: RecurringInvoiceInput,
) {
  const startDate = new Date(input.startDate);

  return prisma.recurringInvoiceProfile.create({
    data: {
      organizationId,
      clientId: input.clientId,
      name: input.name,
      currency: input.currency.toUpperCase(),
      frequency: input.frequency,
      startDate,
      endDate: input.endDate ? new Date(input.endDate) : null,
      nextRunDate: startDate,
      dueInDays: input.dueInDays,
      autoFinalize: input.autoFinalize,
      notes: input.notes || null,
      termsAndConditions: input.termsAndConditions || null,
      lines: { create: buildLineData(input) },
    },
  });
}

export async function updateRecurringProfile(
  organizationId: string,
  profileId: string,
  input: RecurringInvoiceInput,
) {
  const profile = await prisma.recurringInvoiceProfile.findFirst({
    where: { id: profileId, organizationId },
    select: { id: true, lastGeneratedAt: true },
  });
  if (!profile) return null;

  const startDate = new Date(input.startDate);

  return prisma.$transaction(async (tx) => {
    await tx.recurringInvoiceLine.deleteMany({ where: { profileId: profile.id } });
    return tx.recurringInvoiceProfile.update({
      where: { id: profile.id },
      data: {
        clientId: input.clientId,
        name: input.name,
        currency: input.currency.toUpperCase(),
        frequency: input.frequency,
        startDate,
        endDate: input.endDate ? new Date(input.endDate) : null,
        // Only rewind nextRunDate if this profile has never generated an
        // invoice yet — otherwise editing shouldn't disturb the schedule.
        ...(profile.lastGeneratedAt ? {} : { nextRunDate: startDate }),
        dueInDays: input.dueInDays,
        autoFinalize: input.autoFinalize,
        notes: input.notes || null,
        termsAndConditions: input.termsAndConditions || null,
        lines: { create: buildLineData(input) },
      },
    });
  });
}

export async function setRecurringProfileStatus(
  organizationId: string,
  profileId: string,
  status: "ACTIVE" | "PAUSED" | "ENDED",
) {
  const profile = await prisma.recurringInvoiceProfile.findFirst({
    where: { id: profileId, organizationId },
    select: { id: true },
  });
  if (!profile) return null;

  return prisma.recurringInvoiceProfile.update({
    where: { id: profile.id },
    data: { status },
  });
}

export async function deleteRecurringProfile(
  organizationId: string,
  profileId: string,
) {
  const profile = await prisma.recurringInvoiceProfile.findFirst({
    where: { id: profileId, organizationId },
    select: { id: true, lastGeneratedAt: true },
  });
  if (!profile || profile.lastGeneratedAt) return null;

  await prisma.recurringInvoiceProfile.delete({ where: { id: profile.id } });
  return true;
}
