import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/server/db/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth({
  basePath: "/api/portal-auth",
  secret: process.env.PORTAL_AUTH_SECRET,
  session: { strategy: "jwt" },
  pages: { signIn: "/portal/login" },
  cookies: {
    sessionToken: {
      name: "portal-session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const email = credentials?.email;
        const password = credentials?.password;
        if (typeof email !== "string" || typeof password !== "string") {
          return null;
        }

        const portalUser = await prisma.clientPortalUser.findUnique({
          where: { email },
        });
        if (!portalUser) return null;

        const isValid = await bcrypt.compare(password, portalUser.passwordHash);
        if (!isValid) return null;

        return { id: portalUser.id, email: portalUser.email, name: portalUser.name };
      },
    }),
  ],
  callbacks: {
    jwt: async ({ token, user, trigger }) => {
      if (user?.id) {
        token.portalUserId = user.id;
      }

      const portalUserId = token.portalUserId as string | undefined;
      if (!portalUserId) return token;

      if (user || trigger === "update" || !token.accessGrants) {
        const grants = await prisma.clientPortalAccess.findMany({
          where: { clientPortalUserId: portalUserId },
          include: {
            client: { select: { displayName: true } },
            organization: { select: { name: true } },
          },
        });

        token.accessGrants = grants.map((grant) => ({
          clientId: grant.clientId,
          clientName: grant.client.displayName,
          organizationId: grant.organizationId,
          organizationName: grant.organization.name,
        }));
      }

      return token;
    },
    session: async ({ session, token }) => {
      session.user.id = token.portalUserId as string;
      session.accessGrants =
        (token.accessGrants as {
          clientId: string;
          clientName: string;
          organizationId: string;
          organizationName: string;
        }[]) ?? [];
      return session;
    },
  },
});
