import { getTranslations } from "next-intl/server";
import { prisma } from "@/server/db/prisma";
import { requireOrgRole } from "@/server/context/org-context";
import { MembersTable, type MemberRow } from "@/components/settings/members-table";
import { AddMemberDialog } from "@/components/settings/add-member-dialog";

export default async function MembersSettingsPage() {
  const ctx = await requireOrgRole("ADMIN");
  const t = await getTranslations("settings.members");

  const memberships = await prisma.membership.findMany({
    where: { organizationId: ctx.organizationId },
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "asc" },
  });

  const members: MemberRow[] = memberships.map((m) => ({
    membershipId: m.id,
    name: m.user.name,
    email: m.user.email,
    role: m.role,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <AddMemberDialog />
      </div>
      <MembersTable members={members} />
    </div>
  );
}
