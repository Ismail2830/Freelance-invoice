import "server-only";
import { prisma } from "@/server/db/prisma";
import type { PortalAccessGrant } from "@/server/context/portal-context";

function grantsFilter(grants: PortalAccessGrant[]) {
  return grants.map((grant) => ({
    organizationId: grant.organizationId,
    clientId: grant.clientId,
  }));
}

export function listPortalInvoices(grants: PortalAccessGrant[]) {
  if (grants.length === 0) return Promise.resolve([]);
  return prisma.invoice.findMany({
    where: { OR: grantsFilter(grants), status: { not: "DRAFT" } },
    include: { client: { select: { displayName: true } } },
    orderBy: [{ issueDate: "desc" }],
  });
}

export function listPortalEstimates(grants: PortalAccessGrant[]) {
  if (grants.length === 0) return Promise.resolve([]);
  return prisma.estimate.findMany({
    where: { OR: grantsFilter(grants), status: { not: "DRAFT" } },
    include: { client: { select: { displayName: true } } },
    orderBy: [{ issueDate: "desc" }],
  });
}

export async function getPortalInvoiceById(
  grants: PortalAccessGrant[],
  invoiceId: string,
) {
  if (grants.length === 0) return null;
  return prisma.invoice.findFirst({
    where: { id: invoiceId, OR: grantsFilter(grants), status: { not: "DRAFT" } },
    include: {
      client: true,
      lines: { orderBy: { sortOrder: "asc" }, include: { item: true, taxRate: true } },
      payments: { orderBy: { paidAt: "asc" } },
    },
  });
}

export async function getPortalEstimateById(
  grants: PortalAccessGrant[],
  estimateId: string,
) {
  if (grants.length === 0) return null;
  return prisma.estimate.findFirst({
    where: { id: estimateId, OR: grantsFilter(grants), status: { not: "DRAFT" } },
    include: {
      client: true,
      lines: { orderBy: { sortOrder: "asc" }, include: { item: true, taxRate: true } },
    },
  });
}
