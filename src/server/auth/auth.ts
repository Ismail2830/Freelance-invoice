import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { prisma } from "@/server/db/prisma";
import type { OrgRole } from "@/generated/prisma/enums";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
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

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return null;

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) return null;

        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
  callbacks: {
    jwt: async ({ token, user, trigger, session }) => {
      if (user?.id) {
        token.userId = user.id;
      }

      const userId = token.userId as string | undefined;
      if (!userId) return token;

      if (user || trigger === "update" || !token.memberships) {
        const memberships = await prisma.membership.findMany({
          where: { userId },
          include: { organization: { select: { id: true, name: true } } },
        });

        token.memberships = memberships.map((m) => ({
          organizationId: m.organizationId,
          organizationName: m.organization.name,
          role: m.role,
        }));

        const requestedOrgId =
          trigger === "update" &&
          session &&
          typeof session === "object" &&
          "activeOrganizationId" in session
            ? (session.activeOrganizationId as string)
            : undefined;

        const stillValid =
          requestedOrgId &&
          memberships.some((m) => m.organizationId === requestedOrgId);

        if (stillValid) {
          token.activeOrganizationId = requestedOrgId;
        } else if (
          !token.activeOrganizationId ||
          !memberships.some((m) => m.organizationId === token.activeOrganizationId)
        ) {
          token.activeOrganizationId = memberships[0]?.organizationId;
        }
      }

      return token;
    },
    session: async ({ session, token }) => {
      session.user.id = token.userId as string;
      session.memberships =
        (token.memberships as {
          organizationId: string;
          organizationName: string;
          role: OrgRole;
        }[]) ?? [];
      session.activeOrganizationId = token.activeOrganizationId as string;
      return session;
    },
  },
});
