"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { saveReminderSettings } from "@/actions/reminders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ReminderSettingsForm({
  remindersEnabled,
  daysBeforeDue,
  daysAfterDue,
}: {
  remindersEnabled: boolean;
  daysBeforeDue: number[];
  daysAfterDue: number[];
}) {
  const t = useTranslations("settings.reminders");
  const [state, formAction, isPending] = useActionState(
    saveReminderSettings,
    undefined,
  );

  return (
    <form action={formAction} className="flex max-w-xl flex-col gap-4">
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="remindersEnabled"
          defaultChecked={remindersEnabled}
          className="size-4"
        />
        {t("enable")}
      </label>

      <div className="flex flex-col gap-2">
        <Label htmlFor="daysBeforeDue">{t("daysBeforeDue")}</Label>
        <Input
          id="daysBeforeDue"
          name="daysBeforeDue"
          defaultValue={daysBeforeDue.join(", ")}
          placeholder="3"
        />
        <p className="text-xs text-muted-foreground">{t("daysBeforeDueHint")}</p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="daysAfterDue">{t("daysAfterDue")}</Label>
        <Input
          id="daysAfterDue"
          name="daysAfterDue"
          defaultValue={daysAfterDue.join(", ")}
          placeholder="3, 7, 14"
        />
        <p className="text-xs text-muted-foreground">{t("daysAfterDueHint")}</p>
      </div>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? t("saving") : t("save")}
        </Button>
        {state?.error && (
          <span className="text-sm text-destructive" role="alert">
            {state.error}
          </span>
        )}
      </div>
    </form>
  );
}
