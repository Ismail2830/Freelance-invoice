import "server-only";
import { sumDecimals } from "@/lib/money";
import type { Prisma } from "@/generated/prisma/client";

/**
 * Recomputes Invoice.amountPaid/balanceDue from its Payment rows and updates
 * status: balanceDue <= 0 -> PAID, partially paid -> PARTIAL, otherwise the
 * status is left untouched (e.g. SENT/VIEWED/OVERDUE).
 */
export async function recalculateInvoiceBalance(
  tx: Prisma.TransactionClient,
  invoiceId: string,
) {
  const [invoice, payments] = await Promise.all([
    tx.invoice.findUniqueOrThrow({ where: { id: invoiceId } }),
    tx.payment.findMany({ where: { invoiceId }, select: { amount: true } }),
  ]);

  const amountPaid = sumDecimals(payments.map((p) => p.amount));
  const balanceDue = invoice.total.minus(amountPaid);

  const status =
    balanceDue.lte(0) ? "PAID" : amountPaid.gt(0) ? "PARTIAL" : invoice.status;

  return tx.invoice.update({
    where: { id: invoiceId },
    data: { amountPaid, balanceDue, status },
  });
}
