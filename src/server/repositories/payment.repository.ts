import "server-only";
import { prisma } from "@/server/db/prisma";

export function listPaymentsForInvoice(organizationId: string, invoiceId: string) {
  return prisma.payment.findMany({
    where: { organizationId, invoiceId },
    orderBy: { paidAt: "desc" },
  });
}
