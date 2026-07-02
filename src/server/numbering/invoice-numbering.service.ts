import "server-only";
import { prisma } from "@/server/db/prisma";
import { Prisma } from "@/generated/prisma/client";

type CounterRow = {
  id: string;
  currentValue: number;
  prefix: string;
  padding: number;
};

/**
 * Assigns the next legal sequential invoice number for an organization and
 * finalizes the invoice (DRAFT -> SENT). Must run inside a Serializable
 * transaction with a row lock on the counter so concurrent finalize calls
 * within the same organization serialize instead of racing, and so a
 * rollback (e.g. because the invoice was already finalized) also rolls back
 * the counter increment — guaranteeing no gaps and no reuse.
 */
export async function assignInvoiceNumber(
  organizationId: string,
  invoiceId: string,
) {
  return prisma.$transaction(
    async (tx) => {
      const counterRows = await tx.$queryRaw<CounterRow[]>`
        SELECT id, "currentValue", prefix, padding
        FROM "InvoiceCounter"
        WHERE "organizationId" = ${organizationId} AND series = 'DEFAULT'
        FOR UPDATE
      `;

      const counter = counterRows[0];
      if (!counter) {
        throw new Error(
          `Invoice counter not initialized for organization ${organizationId}`,
        );
      }

      const invoice = await tx.invoice.findFirst({
        where: { id: invoiceId, organizationId },
      });

      if (!invoice) {
        throw new Error("Invoice not found");
      }
      if (invoice.status !== "DRAFT" || invoice.invoiceNumber !== null) {
        throw new Error("Invoice is already finalized");
      }

      const nextValue = counter.currentValue + 1;
      const formattedNumber = `${counter.prefix}${String(nextValue).padStart(counter.padding, "0")}`;

      await tx.invoiceCounter.update({
        where: { id: counter.id },
        data: { currentValue: nextValue },
      });

      const updated = await tx.invoice.update({
        where: { id: invoice.id },
        data: {
          invoiceNumber: formattedNumber,
          invoiceNumberSeq: nextValue,
          status: "SENT",
          finalizedAt: new Date(),
        },
      });

      await tx.auditLog.create({
        data: {
          organizationId,
          actorType: "STAFF",
          action: "invoice.finalize",
          entityType: "Invoice",
          entityId: invoice.id,
          metadata: { invoiceNumber: formattedNumber },
        },
      });

      return updated;
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );
}
