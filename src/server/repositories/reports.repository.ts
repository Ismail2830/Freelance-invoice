import "server-only";
import { prisma } from "@/server/db/prisma";
import { sumDecimals } from "@/lib/money";
import { toIntlLocale } from "@/lib/locale";

function monthLabels(locale: string): string[] {
  const intlLocale = toIntlLocale(locale);
  return Array.from({ length: 12 }, (_, month) =>
    new Date(Date.UTC(2000, month, 1)).toLocaleDateString(intlLocale, {
      month: "short",
    }),
  );
}

export async function getRevenueByYear(
  organizationId: string,
  year: number,
  locale: string,
) {
  const yearStart = new Date(Date.UTC(year, 0, 1));
  const yearEnd = new Date(Date.UTC(year + 1, 0, 1));

  const [invoices, payments] = await Promise.all([
    prisma.invoice.findMany({
      where: {
        organizationId,
        status: { not: "DRAFT" },
        issueDate: { gte: yearStart, lt: yearEnd },
      },
      select: { total: true, issueDate: true },
    }),
    prisma.payment.findMany({
      where: { organizationId, paidAt: { gte: yearStart, lt: yearEnd } },
      select: { amount: true, paidAt: true },
    }),
  ]);

  const months = monthLabels(locale).map((label, index) => {
    const invoiced = sumDecimals(
      invoices
        .filter((inv) => inv.issueDate.getUTCMonth() === index)
        .map((inv) => inv.total),
    );
    const collected = sumDecimals(
      payments
        .filter((p) => p.paidAt.getUTCMonth() === index)
        .map((p) => p.amount),
    );
    return {
      label,
      invoiced: Number(invoiced.toFixed(2)),
      collected: Number(collected.toFixed(2)),
    };
  });

  return {
    months,
    totalInvoiced: sumDecimals(invoices.map((i) => i.total)).toFixed(2),
    totalCollected: sumDecimals(payments.map((p) => p.amount)).toFixed(2),
  };
}

export async function getTaxReport(organizationId: string, year: number) {
  const yearStart = new Date(Date.UTC(year, 0, 1));
  const yearEnd = new Date(Date.UTC(year + 1, 0, 1));

  const lines = await prisma.invoiceLine.findMany({
    where: {
      invoice: {
        organizationId,
        status: { not: "DRAFT" },
        issueDate: { gte: yearStart, lt: yearEnd },
      },
    },
    include: { taxRate: true },
  });

  const byRate = new Map<string, { label: string; base: number; tax: number }>();
  for (const line of lines) {
    const key = line.taxRate?.id ?? "none";
    const label = line.taxRate?.name ?? "Exonéré / Aucun";
    const existing = byRate.get(key) ?? { label, base: 0, tax: 0 };
    existing.base += Number(line.lineSubtotal);
    existing.tax += Number(line.lineTaxAmount);
    byRate.set(key, existing);
  }

  return [...byRate.values()].sort((a, b) => b.tax - a.tax);
}

export async function getClientAgingReport(organizationId: string) {
  const invoices = await prisma.invoice.findMany({
    where: {
      organizationId,
      status: { in: ["SENT", "VIEWED", "PARTIAL", "OVERDUE"] },
      balanceDue: { gt: 0 },
    },
    include: { client: { select: { id: true, displayName: true } } },
  });

  const today = new Date();
  const byClient = new Map<
    string,
    { clientName: string; current: number; d30: number; d60: number; d90: number }
  >();

  for (const invoice of invoices) {
    const key = invoice.clientId;
    const existing = byClient.get(key) ?? {
      clientName: invoice.client.displayName,
      current: 0,
      d30: 0,
      d60: 0,
      d90: 0,
    };

    const dueDate = invoice.dueDate ?? invoice.issueDate;
    const daysOverdue = Math.floor(
      (today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24),
    );
    const balance = Number(invoice.balanceDue);

    if (daysOverdue <= 0) existing.current += balance;
    else if (daysOverdue <= 30) existing.d30 += balance;
    else if (daysOverdue <= 60) existing.d60 += balance;
    else existing.d90 += balance;

    byClient.set(key, existing);
  }

  return [...byClient.values()]
    .map((row) => ({
      ...row,
      total: row.current + row.d30 + row.d60 + row.d90,
    }))
    .sort((a, b) => b.total - a.total);
}

export async function getExpensesByCategory(organizationId: string, year: number) {
  const yearStart = new Date(Date.UTC(year, 0, 1));
  const yearEnd = new Date(Date.UTC(year + 1, 0, 1));

  const expenses = await prisma.expense.findMany({
    where: { organizationId, expenseDate: { gte: yearStart, lt: yearEnd } },
    include: { category: { select: { name: true } } },
  });

  const byCategory = new Map<string, { label: string; total: number }>();
  for (const expense of expenses) {
    const key = expense.categoryId ?? "none";
    const label = expense.category?.name ?? "Sans catégorie";
    const existing = byCategory.get(key) ?? { label, total: 0 };
    existing.total += Number(expense.totalAmount);
    byCategory.set(key, existing);
  }

  return [...byCategory.values()].sort((a, b) => b.total - a.total);
}
