import "server-only";
import { forbidden } from "next/navigation";
import { getLocale } from "next-intl/server";
import { auth } from "@/server/auth/auth";
import { redirect } from "@/i18n/navigation";
import type { OrgRole } from "@/generated/prisma/enums";

const ROLE_ORDER: Record<OrgRole, number> = {
  STAFF: 0,
  ADMIN: 1,
  OWNER: 2,
};

export type OrgContext = {
  userId: string;
  organizationId: string;
  role: OrgRole;
};

export async function getCurrentOrgContext(): Promise<OrgContext> {
  const session = await auth();
  if (!session?.user) {
    const locale = await getLocale();
    redirect({ href: "/login", locale });
    throw new Error("Unreachable");
  }

  const orgId = session.activeOrganizationId;
  const membership = session.memberships.find(
    (m) => m.organizationId === orgId,
  );

  if (!membership) {
    const locale = await getLocale();
    redirect({ href: "/login", locale });
    throw new Error("Unreachable");
  }

  return { userId: session.user.id, organizationId: orgId, role: membership.role };
}

export async function requireOrgRole(minRole: OrgRole): Promise<OrgContext> {
  const ctx = await getCurrentOrgContext();
  if (ROLE_ORDER[ctx.role] < ROLE_ORDER[minRole]) {
    forbidden();
  }
  return ctx;
}
