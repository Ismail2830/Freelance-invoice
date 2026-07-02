import "server-only";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { prisma } from "@/server/db/prisma";

export async function getPortalAccessForClient(
  organizationId: string,
  clientId: string,
) {
  return prisma.clientPortalAccess.findFirst({
    where: { organizationId, clientId },
    include: { clientPortalUser: { select: { email: true } } },
  });
}

function generateTempPassword(): string {
  return crypto.randomBytes(9).toString("base64url");
}

/**
 * Invites (or re-invites) a client to the portal. Re-inviting an existing
 * portal user resets their password — this doubles as an "resend access"
 * mechanism since there's no self-service password reset yet.
 */
export async function inviteClientToPortal(
  organizationId: string,
  clientId: string,
): Promise<{ email: string; tempPassword: string } | { error: string }> {
  const client = await prisma.client.findFirst({
    where: { id: clientId, organizationId },
    select: { id: true, email: true, displayName: true },
  });
  if (!client) return { error: "Client introuvable." };
  if (!client.email) {
    return { error: "Ce client n'a pas d'adresse e-mail." };
  }

  const tempPassword = generateTempPassword();
  const passwordHash = await bcrypt.hash(tempPassword, 12);

  const portalUser = await prisma.clientPortalUser.upsert({
    where: { email: client.email },
    create: { email: client.email, name: client.displayName, passwordHash },
    update: { passwordHash },
  });

  await prisma.clientPortalAccess.upsert({
    where: {
      clientPortalUserId_clientId: {
        clientPortalUserId: portalUser.id,
        clientId: client.id,
      },
    },
    create: {
      clientPortalUserId: portalUser.id,
      organizationId,
      clientId: client.id,
    },
    update: {},
  });

  return { email: client.email, tempPassword };
}
