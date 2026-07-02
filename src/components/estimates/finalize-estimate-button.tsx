"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { finalizeEstimateAction } from "@/actions/estimates";
import { Button } from "@/components/ui/button";

export function FinalizeEstimateButton({ estimateId }: { estimateId: string }) {
  const t = useTranslations("estimates.detail");
  const [isPending, startTransition] = useTransition();

  function onClick() {
    if (!window.confirm(t("finalizeConfirm"))) return;
    startTransition(() => finalizeEstimateAction(estimateId));
  }

  return (
    <Button onClick={onClick} disabled={isPending}>
      {isPending ? t("finalizing") : t("finalize")}
    </Button>
  );
}
