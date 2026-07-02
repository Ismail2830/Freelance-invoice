import "server-only";
import { prisma } from "@/server/db/prisma";

export function listTaxRates(organizationId: string) {
  return prisma.taxRate.findMany({
    where: { organizationId },
    orderBy: [{ isActive: "desc" }, { rate: "desc" }],
  });
}

export async function setDefaultTaxRate(organizationId: string, taxRateId: string) {
  const taxRate = await prisma.taxRate.findFirst({
    where: { id: taxRateId, organizationId },
    select: { id: true },
  });
  if (!taxRate) return null;

  return prisma.$transaction(async (tx) => {
    await tx.taxRate.updateMany({
      where: { organizationId, isDefault: true },
      data: { isDefault: false },
    });
    return tx.taxRate.update({
      where: { id: taxRate.id },
      data: { isDefault: true },
    });
  });
}

export async function setTaxRateActive(
  organizationId: string,
  taxRateId: string,
  isActive: boolean,
) {
  const taxRate = await prisma.taxRate.findFirst({
    where: { id: taxRateId, organizationId },
    select: { id: true },
  });
  if (!taxRate) return null;

  return prisma.taxRate.update({ where: { id: taxRate.id }, data: { isActive } });
}
