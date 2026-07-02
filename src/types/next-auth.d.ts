import type { OrgRole } from "@/generated/prisma/enums";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
    };
    // Staff-session fields (src/server/auth/auth.ts).
    memberships: Array<{
      organizationId: string;
      organizationName: string;
      role: OrgRole;
    }>;
    activeOrganizationId: string;
    // Portal-session fields (src/server/auth/portal-auth.ts). Optional
    // because the staff and portal sessions come from two separate
    // NextAuth() instances but share these ambient type declarations.
    accessGrants?: Array<{
      clientId: string;
      clientName: string;
      organizationId: string;
      organizationName: string;
    }>;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId?: string;
    memberships?: Array<{
      organizationId: string;
      organizationName: string;
      role: OrgRole;
    }>;
    activeOrganizationId?: string;
    portalUserId?: string;
    accessGrants?: Array<{
      clientId: string;
      clientName: string;
      organizationId: string;
      organizationName: string;
    }>;
  }
}
