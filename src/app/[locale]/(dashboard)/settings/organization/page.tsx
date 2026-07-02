import { getTranslations } from "next-intl/server";
import { prisma } from "@/server/db/prisma";
import { requireOrgRole } from "@/server/context/org-context";
import { OrganizationProfileForm } from "@/components/settings/organization-profile-form";

export default async function OrganizationSettingsPage() {
  const ctx = await requireOrgRole("ADMIN");
  const t = await getTranslations("settings.organization");

  const organization = await prisma.organization.findUniqueOrThrow({
    where: { id: ctx.organizationId },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>
      <OrganizationProfileForm organization={organization} />
    </div>
  );
}
