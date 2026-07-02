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
 * Assigns the next sequential estimate number for an organization and marks
 * the estimate as sent (DRAFT -> SENT). Same row-locked transaction pattern
 * as invoice numbering for gapless numbering, but estimates have no legal
 * numbering requirement and no DB immutability trigger — they can still be
 * edited/re-sent after this.
 */
export async function assignEstimateNumber(
  organizationId: string,
  estimateId: string,
) {
  return prisma.$transaction(
    async (tx) => {
      const counterRows = await tx.$queryRaw<CounterRow[]>`
        SELECT id, "currentValue", prefix, padding
        FROM "EstimateCounter"
        WHERE "organizationId" = ${organizationId} AND series = 'DEFAULT'
        FOR UPDATE
      `;

      const counter = counterRows[0];
      if (!counter) {
        throw new Error(
          `Estimate counter not initialized for organization ${organizationId}`,
        );
      }

      const estimate = await tx.estimate.findFirst({
        where: { id: estimateId, organizationId },
      });

      if (!estimate) {
        throw new Error("Estimate not found");
      }
      if (estimate.status !== "DRAFT" || estimate.estimateNumber !== null) {
        throw new Error("Estimate is already finalized");
      }

      const nextValue = counter.currentValue + 1;
      const formattedNumber = `${counter.prefix}${String(nextValue).padStart(counter.padding, "0")}`;

      await tx.estimateCounter.update({
        where: { id: counter.id },
        data: { currentValue: nextValue },
      });

      const updated = await tx.estimate.update({
        where: { id: estimate.id },
        data: {
          estimateNumber: formattedNumber,
          estimateNumberSeq: nextValue,
          status: "SENT",
        },
      });

      await tx.auditLog.create({
        data: {
          organizationId,
          actorType: "STAFF",
          action: "estimate.finalize",
          entityType: "Estimate",
          entityId: estimate.id,
          metadata: { estimateNumber: formattedNumber },
        },
      });

      return updated;
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );
}
