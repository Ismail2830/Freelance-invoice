import "server-only";
import { prisma } from "@/server/db/prisma";
import { sumDecimals } from "@/lib/money";
import { toIntlLocale } from "@/lib/locale";

const OPEN_STATUSES = ["SENT", "VIEWED", "PARTIAL", "OVERDUE"] as const;

function startOfMonth(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

export async function getDashboardStats(organizationId: string) {
  const now = new Date();
  const monthStart = startOfMonth(now);

  const [paidThisMonth, outstanding, overdue, draftCount] = await Promise.all([
    prisma.payment.findMany({
      where: { organizationId, paidAt: { gte: monthStart } },
      select: { amount: true },
    }),
    prisma.invoice.findMany({
      where: { organizationId, status: { in: [...OPEN_STATUSES] } },
      select: { balanceDue: true },
    }),
    prisma.invoice.findMany({
      where: { organizationId, status: "OVERDUE" },
      select: { balanceDue: true },
    }),
    prisma.invoice.count({ where: { organizationId, status: "DRAFT" } }),
  ]);

  return {
    paidThisMonth: sumDecimals(paidThisMonth.map((p) => p.amount)).toFixed(2),
    outstanding: sumDecimals(outstanding.map((i) => i.balanceDue)).toFixed(2),
    outstandingCount: outstanding.length,
    overdue: sumDecimals(overdue.map((i) => i.balanceDue)).toFixed(2),
    overdueCount: overdue.length,
    draftCount,
  };
}

export async function getMonthlyRevenue(
  organizationId: string,
  locale: string,
  months = 6,
) {
  const now = new Date();
  const intlLocale = toIntlLocale(locale);
  const buckets: { key: string; label: string; start: Date; end: Date }[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i + 1, 1));
    buckets.push({
      key: `${start.getUTCFullYear()}-${start.getUTCMonth()}`,
      label: start.toLocaleDateString(intlLocale, { month: "short" }),
      start,
      end,
    });
  }

  const payments = await prisma.payment.findMany({
    where: {
      organizationId,
      paidAt: { gte: buckets[0].start, lt: buckets[buckets.length - 1].end },
    },
    select: { amount: true, paidAt: true },
  });

  return buckets.map((bucket) => {
    const total = sumDecimals(
      payments
        .filter((p) => p.paidAt >= bucket.start && p.paidAt < bucket.end)
        .map((p) => p.amount),
    );
    return { label: bucket.label, total: Number(total.toFixed(2)) };
  });
}

export function getRecentInvoices(organizationId: string, limit = 6) {
  return prisma.invoice.findMany({
    where: { organizationId, status: { not: "DRAFT" } },
    include: { client: { select: { displayName: true } } },
    orderBy: [{ issueDate: "desc" }],
    take: limit,
  });
}

export async function getUpcomingRecurring(organizationId: string, limit = 5) {
  return prisma.recurringInvoiceProfile.findMany({
    where: { organizationId, status: "ACTIVE" },
    include: { client: { select: { displayName: true } } },
    orderBy: { nextRunDate: "asc" },
    take: limit,
  });
}
