import "server-only";
import { prisma } from "@/server/db/prisma";
import type { Prisma } from "@/generated/prisma/client";

export function listItems(organizationId: string, search?: string) {
  return prisma.item.findMany({
    where: {
      organizationId,
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { sku: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: { defaultTaxRate: true },
    orderBy: { name: "asc" },
  });
}

export function getItemById(organizationId: string, itemId: string) {
  return prisma.item.findFirst({
    where: { id: itemId, organizationId },
    include: { defaultTaxRate: true },
  });
}

export function createItem(
  organizationId: string,
  data: Omit<Prisma.ItemCreateInput, "organization">,
) {
  return prisma.item.create({
    data: { ...data, organization: { connect: { id: organizationId } } },
  });
}

export async function updateItem(
  organizationId: string,
  itemId: string,
  data: Prisma.ItemUpdateInput,
) {
  const item = await prisma.item.findFirst({
    where: { id: itemId, organizationId },
    select: { id: true },
  });
  if (!item) return null;

  return prisma.item.update({ where: { id: item.id }, data });
}

export async function setItemActive(
  organizationId: string,
  itemId: string,
  isActive: boolean,
) {
  const item = await prisma.item.findFirst({
    where: { id: itemId, organizationId },
    select: { id: true },
  });
  if (!item) return null;

  return prisma.item.update({ where: { id: item.id }, data: { isActive } });
}
