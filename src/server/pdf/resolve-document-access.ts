import "server-only";
import { auth } from "@/server/auth/auth";
import { auth as portalAuth } from "@/server/auth/portal-auth";
import { prisma } from "@/server/db/prisma";

/**
 * Resolves which organizationId a PDF request is allowed to read as, trying
 * the staff session first, then falling back to a portal session that has
 * been granted access to the specific client this invoice/estimate belongs
 * to. Returns null if neither grants access.
 */
export async function resolveOrganizationIdForDocument(
  documentType: "invoice" | "estimate",
  documentId: string,
): Promise<string | null> {
  const staffSession = await auth();
  if (staffSession?.user) {
    const membership = staffSession.memberships.find(
      (m) => m.organizationId === staffSession.activeOrganizationId,
    );
    if (membership) return staffSession.activeOrganizationId;
  }

  const portalSession = await portalAuth();
  if (!portalSession?.user) return null;

  const record =
    documentType === "invoice"
      ? await prisma.invoice.findUnique({
          where: { id: documentId },
          select: { organizationId: true, clientId: true },
        })
      : await prisma.estimate.findUnique({
          where: { id: documentId },
          select: { organizationId: true, clientId: true },
        });
  if (!record) return null;

  const hasAccess = (portalSession.accessGrants ?? []).some(
    (grant) =>
      grant.organizationId === record.organizationId &&
      grant.clientId === record.clientId,
  );

  return hasAccess ? record.organizationId : null;
}
