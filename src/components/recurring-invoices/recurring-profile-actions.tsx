"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import {
  pauseRecurringProfileAction,
  resumeRecurringProfileAction,
  endRecurringProfileAction,
  deleteRecurringProfileAction,
  generateRecurringInvoiceNowAction,
} from "@/actions/recurring-invoices";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { RecurringProfileStatus } from "@/generated/prisma/enums";

export function RecurringProfileActions({
  profileId,
  status,
  canDelete,
}: {
  profileId: string;
  status: RecurringProfileStatus;
  canDelete: boolean;
}) {
  const t = useTranslations("recurringInvoices.detail");
  const [isPending, startTransition] = useTransition();
  const [generateResult, setGenerateResult] = useState<{
    error?: string;
    invoiceId?: string;
  } | null>(null);

  function onGenerateNow() {
    startTransition(async () => {
      const result = await generateRecurringInvoiceNowAction(profileId);
      setGenerateResult(result);
    });
  }

  function onPause() {
    startTransition(() => pauseRecurringProfileAction(profileId));
  }
  function onResume() {
    startTransition(() => resumeRecurringProfileAction(profileId));
  }
  function onEnd() {
    if (!window.confirm(t("endConfirm"))) return;
    startTransition(() => endRecurringProfileAction(profileId));
  }
  function onDelete() {
    if (!window.confirm(t("deleteConfirm"))) return;
    startTransition(() => deleteRecurringProfileAction(profileId));
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex gap-2">
        {status === "ACTIVE" && (
          <Button onClick={onGenerateNow} disabled={isPending}>
            {t("generateNow")}
          </Button>
        )}
        {status === "ACTIVE" && (
          <Button variant="outline" onClick={onPause} disabled={isPending}>
            {t("pause")}
          </Button>
        )}
        {status === "PAUSED" && (
          <Button variant="outline" onClick={onResume} disabled={isPending}>
            {t("resume")}
          </Button>
        )}
        {status !== "ENDED" && (
          <Button variant="outline" onClick={onEnd} disabled={isPending}>
            {t("end")}
          </Button>
        )}
        {canDelete && (
          <Button variant="ghost" onClick={onDelete} disabled={isPending}>
            {t("delete")}
          </Button>
        )}
      </div>
      {generateResult?.error && (
        <span className="text-sm text-destructive" role="alert">
          {generateResult.error}
        </span>
      )}
      {generateResult?.invoiceId && (
        <span className="text-sm text-muted-foreground">
          {t("generated")}{" "}
          <Link
            href={`/invoices/${generateResult.invoiceId}`}
            className="underline underline-offset-4"
          >
            {t("viewInvoice")}
          </Link>
        </span>
      )}
    </div>
  );
}
