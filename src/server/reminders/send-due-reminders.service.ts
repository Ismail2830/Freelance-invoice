import "server-only";
import { prisma } from "@/server/db/prisma";
import { daysBetween } from "@/lib/recurrence";
import { sendEmail, renderReminderEmail } from "@/lib/email";
import type { ReminderType } from "@/generated/prisma/enums";

const APP_BASE_URL = process.env.AUTH_URL || "http://localhost:3000";
const OPEN_STATUSES = ["SENT", "VIEWED", "PARTIAL", "OVERDUE"] as const;

/**
 * Flips SENT/VIEWED invoices past their due date to OVERDUE. Deliberately
 * excludes PARTIAL so a partially-paid invoice keeps showing its payment
 * progress instead of being relabeled purely "overdue".
 */
export async function updateOverdueInvoiceStatuses(): Promise<number> {
  const result = await prisma.invoice.updateMany({
    where: { status: { in: ["SENT", "VIEWED"] }, dueDate: { lt: new Date() } },
    data: { status: "OVERDUE" },
  });
  return result.count;
}

export type ReminderResult = {
  invoiceId: string;
  type: ReminderType;
  daysOffset: number;
  sent: boolean;
};

function invoiceUrl(invoiceId: string): string {
  return `${APP_BASE_URL}/fr/invoices/${invoiceId}`;
}

async function dispatchReminder(
  organizationName: string,
  invoice: {
    id: string;
    invoiceNumber: string | null;
    total: unknown;
    balanceDue: unknown;
    currency: string;
    dueDate: Date;
    client: { displayName: string; email: string | null };
  },
  type: ReminderType,
  daysOffset: number,
): Promise<ReminderResult | null> {
  if (!invoice.client.email) return null;

  const { subject, html } = renderReminderEmail({
    organizationName,
    clientName: invoice.client.displayName,
    invoiceNumber: invoice.invoiceNumber ?? invoice.id,
    total: String(invoice.total),
    balanceDue: String(invoice.balanceDue),
    currency: invoice.currency,
    dueDate: invoice.dueDate.toISOString().slice(0, 10),
    isOverdue: type === "OVERDUE",
    invoiceUrl: invoiceUrl(invoice.id),
  });

  const { sent } = await sendEmail({ to: invoice.client.email, subject, html });

  await prisma.invoiceReminderLog.create({
    data: { invoiceId: invoice.id, type, daysOffset },
  });

  return { invoiceId: invoice.id, type, daysOffset, sent };
}

/** Called by the daily cron: scans every org with reminders enabled. */
export async function sendDueReminders(): Promise<ReminderResult[]> {
  const orgs = await prisma.organization.findMany({
    where: { remindersEnabled: true },
    select: {
      id: true,
      name: true,
      reminderDaysBeforeDue: true,
      reminderDaysAfterDue: true,
    },
  });

  const today = new Date();
  const results: ReminderResult[] = [];

  for (const org of orgs) {
    if (
      org.reminderDaysBeforeDue.length === 0 &&
      org.reminderDaysAfterDue.length === 0
    ) {
      continue;
    }

    const invoices = await prisma.invoice.findMany({
      where: {
        organizationId: org.id,
        status: { in: [...OPEN_STATUSES] },
        dueDate: { not: null },
      },
      include: { client: { select: { displayName: true, email: true } } },
    });

    for (const invoice of invoices) {
      if (!invoice.dueDate) continue;

      // offset = today - dueDate: negative means still upcoming, positive means overdue.
      const offset = daysBetween(invoice.dueDate, today);
      let type: ReminderType | null = null;
      let daysOffset: number | null = null;

      if (offset < 0 && org.reminderDaysBeforeDue.includes(-offset)) {
        type = "UPCOMING_DUE";
        daysOffset = -offset;
      } else if (offset >= 0 && org.reminderDaysAfterDue.includes(offset)) {
        type = "OVERDUE";
        daysOffset = offset;
      }

      if (!type || daysOffset === null) continue;

      const alreadySent = await prisma.invoiceReminderLog.findUnique({
        where: {
          invoiceId_type_daysOffset: { invoiceId: invoice.id, type, daysOffset },
        },
      });
      if (alreadySent) continue;

      const result = await dispatchReminder(
        org.name,
        { ...invoice, dueDate: invoice.dueDate },
        type,
        daysOffset,
      );
      if (result) results.push(result);
    }
  }

  return results;
}

/** Manual "Send reminder now" trigger for a single invoice, bypassing the schedule. */
export async function sendManualReminder(
  organizationId: string,
  invoiceId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const invoice = await prisma.invoice.findFirst({
    where: { id: invoiceId, organizationId },
    include: {
      client: { select: { displayName: true, email: true } },
      organization: { select: { name: true } },
    },
  });
  if (!invoice) return { ok: false, error: "Facture introuvable." };
  if (!invoice.dueDate) return { ok: false, error: "Cette facture n'a pas de date d'échéance." };
  if (!invoice.client.email) return { ok: false, error: "Ce client n'a pas d'adresse e-mail." };

  const offset = daysBetween(invoice.dueDate, new Date());
  const type: ReminderType = offset >= 0 ? "OVERDUE" : "UPCOMING_DUE";
  const daysOffset = Math.abs(offset);

  const alreadySent = await prisma.invoiceReminderLog.findUnique({
    where: { invoiceId_type_daysOffset: { invoiceId: invoice.id, type, daysOffset } },
  });
  if (alreadySent) {
    return { ok: false, error: "Un rappel a déjà été envoyé aujourd'hui pour cette facture." };
  }

  const result = await dispatchReminder(
    invoice.organization.name,
    { ...invoice, dueDate: invoice.dueDate },
    type,
    daysOffset,
  );
  if (!result) return { ok: false, error: "Ce client n'a pas d'adresse e-mail." };
  return { ok: true };
}
