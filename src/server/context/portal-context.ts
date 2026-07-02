import "server-only";
import { getLocale } from "next-intl/server";
import { auth } from "@/server/auth/portal-auth";
import { redirect } from "@/i18n/navigation";

export type PortalAccessGrant = {
  clientId: string;
  clientName: string;
  organizationId: string;
  organizationName: string;
};

export type PortalContext = {
  portalUserId: string;
  accessGrants: PortalAccessGrant[];
};

export async function getCurrentPortalContext(): Promise<PortalContext> {
  const session = await auth();
  if (!session?.user?.id) {
    const locale = await getLocale();
    redirect({ href: "/portal/login", locale });
    throw new Error("Unreachable");
  }

  return {
    portalUserId: session.user.id,
    accessGrants: session.accessGrants ?? [],
  };
}

/** Returns the matching grant, or null if the portal user has no access to this client. */
export function findGrantForClient(
  ctx: PortalContext,
  organizationId: string,
  clientId: string,
): PortalAccessGrant | null {
  return (
    ctx.accessGrants.find(
      (grant) =>
        grant.organizationId === organizationId && grant.clientId === clientId,
    ) ?? null
  );
}
