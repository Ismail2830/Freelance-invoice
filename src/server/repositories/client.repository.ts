import "server-only";
import { prisma } from "@/server/db/prisma";
import type { Prisma } from "@/generated/prisma/client";

export function listClients(organizationId: string, search?: string) {
  return prisma.client.findMany({
    where: {
      organizationId,
      ...(search
        ? {
            OR: [
              { displayName: { contains: search, mode: "insensitive" } },
              { companyName: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { displayName: "asc" },
  });
}

export function getClientById(organizationId: string, clientId: string) {
  return prisma.client.findFirst({
    where: { id: clientId, organizationId },
    include: { defaultTaxRate: true },
  });
}

export function createClient(
  organizationId: string,
  data: Omit<Prisma.ClientCreateInput, "organization">,
) {
  return prisma.client.create({
    data: { ...data, organization: { connect: { id: organizationId } } },
  });
}

export async function updateClient(
  organizationId: string,
  clientId: string,
  data: Prisma.ClientUpdateInput,
) {
  const client = await prisma.client.findFirst({
    where: { id: clientId, organizationId },
    select: { id: true },
  });
  if (!client) return null;

  return prisma.client.update({ where: { id: client.id }, data });
}

export async function setClientActive(
  organizationId: string,
  clientId: string,
  isActive: boolean,
) {
  const client = await prisma.client.findFirst({
    where: { id: clientId, organizationId },
    select: { id: true },
  });
  if (!client) return null;

  return prisma.client.update({ where: { id: client.id }, data: { isActive } });
}
