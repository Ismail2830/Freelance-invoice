"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import {
  convertEstimateToInvoiceAction,
  markEstimateStatusAction,
} from "@/actions/estimates";
import { Button } from "@/components/ui/button";
import type { EstimateStatus } from "@/generated/prisma/enums";

export function EstimateStatusActions({
  estimateId,
  status,
  convertedInvoiceId,
}: {
  estimateId: string;
  status: EstimateStatus;
  convertedInvoiceId: string | null;
}) {
  const t = useTranslations("estimates.detail");
  const [isPending, startTransition] = useTransition();

  function setStatus(next: EstimateStatus) {
    startTransition(() => markEstimateStatusAction(estimateId, next));
  }

  function convert() {
    startTransition(() => convertEstimateToInvoiceAction(estimateId));
  }

  if (convertedInvoiceId) {
    return null;
  }

  return (
    <div className="flex gap-2">
      {(status === "SENT" || status === "ACCEPTED") && (
        <Button onClick={convert} disabled={isPending}>
          {isPending ? t("converting") : t("convertToInvoice")}
        </Button>
      )}
      {status === "SENT" && (
        <>
          <Button
            variant="outline"
            onClick={() => setStatus("ACCEPTED")}
            disabled={isPending}
          >
            {t("markAccepted")}
          </Button>
          <Button
            variant="outline"
            onClick={() => setStatus("DECLINED")}
            disabled={isPending}
          >
            {t("markDeclined")}
          </Button>
        </>
      )}
    </div>
  );
}
