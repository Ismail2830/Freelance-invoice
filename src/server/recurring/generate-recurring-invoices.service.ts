import "server-only";
import { prisma } from "@/server/db/prisma";
import { computeLineAmounts, sumDecimals } from "@/lib/money";
import { addRecurrencePeriod, addDays } from "@/lib/recurrence";
import { assignInvoiceNumber } from "@/server/numbering/invoice-numbering.service";

export type GenerationResult = {
  profileId: string;
  invoiceId: string;
  invoiceNumber: string | null;
};

/**
 * Creates one invoice from a profile's current line template, advances the
 * profile's schedule, and ends it if the new nextRunDate passes endDate.
 * Runs as a single transaction so a crash mid-generation can't advance the
 * schedule without actually creating the invoice (or vice versa).
 */
async function generateOneRecurringInvoice(
  profileId: string,
  organizationId: string,
) {
  return prisma.$transaction(async (tx) => {
    const profile = await tx.recurringInvoiceProfile.findFirst({
      where: { id: profileId, organizationId, status: "ACTIVE" },
      include: { lines: true },
    });
    if (!profile) return null;

    const taxRates = await tx.taxRate.findMany({ where: { organizationId } });
    const rateMap = new Map(taxRates.map((rate) => [rate.id, rate]));

    const lineInputs = profile.lines.map((line, index) => {
      const taxRate = line.taxRateId ? rateMap.get(line.taxRateId) : undefined;
      const ratePercent =
        taxRate && !taxRate.isExempt ? taxRate.rate.toString() : 0;
      const { lineSubtotal, lineTaxAmount, lineTotal } = computeLineAmounts(
        line.quantity.toString(),
        line.unitPrice.toString(),
        ratePercent,
      );

      return {
        itemId: line.itemId,
        description: line.description,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        taxRateId: line.taxRateId,
        lineSubtotal,
        lineTaxAmount,
        lineTotal,
        sortOrder: index,
      };
    });

    const subtotal = sumDecimals(lineInputs.map((line) => line.lineSubtotal));
    const taxTotal = sumDecimals(lineInputs.map((line) => line.lineTaxAmount));
    const total = subtotal.plus(taxTotal);

    const issueDate = profile.nextRunDate;
    const dueDate = addDays(issueDate, profile.dueInDays);

    const invoice = await tx.invoice.create({
      data: {
        organizationId,
        clientId: profile.clientId,
        currency: profile.currency,
        issueDate,
        dueDate,
        notes: profile.notes,
        termsAndConditions: profile.termsAndConditions,
        subtotal,
        taxTotal,
        total,
        balanceDue: total,
        recurringProfileId: profile.id,
        lines: { create: lineInputs },
      },
    });

    const nextRunDate = addRecurrencePeriod(profile.nextRunDate, profile.frequency);
    const shouldEnd = profile.endDate ? nextRunDate > profile.endDate : false;

    await tx.recurringInvoiceProfile.update({
      where: { id: profile.id },
      data: {
        nextRunDate,
        lastGeneratedAt: new Date(),
        status: shouldEnd ? "ENDED" : profile.status,
      },
    });

    return { invoiceId: invoice.id, autoFinalize: profile.autoFinalize };
  });
}

async function finalizeIfNeeded(
  organizationId: string,
  invoiceId: string,
  autoFinalize: boolean,
): Promise<string | null> {
  if (!autoFinalize) return null;
  const finalized = await assignInvoiceNumber(organizationId, invoiceId);
  return finalized.invoiceNumber;
}

/** Called by the daily cron: generates every profile whose nextRunDate has arrived. */
export async function generateDueRecurringInvoices(): Promise<GenerationResult[]> {
  const dueProfiles = await prisma.recurringInvoiceProfile.findMany({
    where: { status: "ACTIVE", nextRunDate: { lte: new Date() } },
    select: { id: true, organizationId: true },
  });

  const results: GenerationResult[] = [];
  for (const { id, organizationId } of dueProfiles) {
    const generated = await generateOneRecurringInvoice(id, organizationId);
    if (!generated) continue;

    const invoiceNumber = await finalizeIfNeeded(
      organizationId,
      generated.invoiceId,
      generated.autoFinalize,
    );
    results.push({ profileId: id, invoiceId: generated.invoiceId, invoiceNumber });
  }
  return results;
}

/** Manual "Generate now" trigger — bypasses the nextRunDate check for on-demand use. */
export async function generateRecurringInvoiceNow(
  organizationId: string,
  profileId: string,
): Promise<GenerationResult | null> {
  const generated = await generateOneRecurringInvoice(profileId, organizationId);
  if (!generated) return null;

  const invoiceNumber = await finalizeIfNeeded(
    organizationId,
    generated.invoiceId,
    generated.autoFinalize,
  );
  return { profileId, invoiceId: generated.invoiceId, invoiceNumber };
}
