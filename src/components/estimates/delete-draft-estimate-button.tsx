"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { deleteDraftEstimateAction } from "@/actions/estimates";
import { Button } from "@/components/ui/button";

export function DeleteDraftEstimateButton({
  estimateId,
}: {
  estimateId: string;
}) {
  const t = useTranslations("estimates.detail");
  const [isPending, startTransition] = useTransition();

  function onClick() {
    if (!window.confirm(t("confirm"))) return;
    startTransition(() => deleteDraftEstimateAction(estimateId));
  }

  return (
    <Button variant="ghost" onClick={onClick} disabled={isPending}>
      {t("delete")}
    </Button>
  );
}
