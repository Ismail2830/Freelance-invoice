"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { sendInvoiceReminderAction } from "@/actions/reminders";
import { Button } from "@/components/ui/button";
import { Bell } from "lucide-react";

export function SendReminderButton({ invoiceId }: { invoiceId: string }) {
  const t = useTranslations("invoices.payments");
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ error?: string; ok?: boolean } | null>(
    null,
  );

  function onClick() {
    startTransition(async () => {
      const response = await sendInvoiceReminderAction(invoiceId);
      setResult(response);
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button variant="outline" onClick={onClick} disabled={isPending}>
        <Bell className="size-4" />
        {isPending ? t("sendingReminder") : t("sendReminder")}
      </Button>
      {result?.error && (
        <span className="text-sm text-destructive" role="alert">
          {result.error}
        </span>
      )}
      {result?.ok && (
        <span className="text-sm text-muted-foreground">{t("reminderSent")}</span>
      )}
    </div>
  );
}
