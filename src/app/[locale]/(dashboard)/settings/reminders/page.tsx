import { getTranslations } from "next-intl/server";
import { requireOrgRole } from "@/server/context/org-context";
import { prisma } from "@/server/db/prisma";
import { ReminderSettingsForm } from "@/components/settings/reminder-settings-form";

export default async function ReminderSettingsPage() {
  const ctx = await requireOrgRole("ADMIN");
  const t = await getTranslations("settings.reminders");

  const org = await prisma.organization.findFirstOrThrow({
    where: { id: ctx.organizationId },
    select: {
      remindersEnabled: true,
      reminderDaysBeforeDue: true,
      reminderDaysAfterDue: true,
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>
      <ReminderSettingsForm
        remindersEnabled={org.remindersEnabled}
        daysBeforeDue={org.reminderDaysBeforeDue}
        daysAfterDue={org.reminderDaysAfterDue}
      />
    </div>
  );
}
