"use server";

import { revalidatePath } from "next/cache";
import { getCurrentOrgContext } from "@/server/context/org-context";
import { inviteClientToPortal } from "@/server/repositories/client-portal.repository";
import { sendEmail } from "@/lib/email";
import { prisma } from "@/server/db/prisma";

const PORTAL_BASE_URL = process.env.AUTH_URL || "http://localhost:3000";

export async function inviteClientToPortalAction(
  clientId: string,
): Promise<{ error?: string; email?: string }> {
  const ctx = await getCurrentOrgContext();

  const result = await inviteClientToPortal(ctx.organizationId, clientId);
  if ("error" in result) return { error: result.error };

  const organization = await prisma.organization.findUniqueOrThrow({
    where: { id: ctx.organizationId },
    select: { name: true },
  });

  await sendEmail({
    to: result.email,
    subject: `Accès à votre espace client — ${organization.name}`,
    html: `
      <div style="font-family: sans-serif; color: #1a1a1a; max-width: 480px;">
        <p>Bonjour,</p>
        <p>${organization.name} vous a donné accès à votre espace client pour consulter vos factures et devis.</p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
          <tr><td style="padding: 4px 0; color: #666;">E-mail</td><td>${result.email}</td></tr>
          <tr><td style="padding: 4px 0; color: #666;">Mot de passe temporaire</td><td>${result.tempPassword}</td></tr>
        </table>
        <p><a href="${PORTAL_BASE_URL}/fr/portal/login" style="display: inline-block; background: #111; color: #fff; padding: 10px 16px; text-decoration: none; border-radius: 6px;">Accéder à mon espace</a></p>
      </div>
    `,
  });

  revalidatePath(`/clients/${clientId}`);
  return { email: result.email };
}
