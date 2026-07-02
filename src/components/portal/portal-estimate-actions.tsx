"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { respondToEstimateAction } from "@/actions/portal";
import { Button } from "@/components/ui/button";

export function PortalEstimateActions({ estimateId }: { estimateId: string }) {
  const t = useTranslations("portal.estimate");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function respond(response: "ACCEPTED" | "DECLINED") {
    startTransition(async () => {
      const result = await respondToEstimateAction(estimateId, response);
      if (result.error) setError(result.error);
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex gap-2">
        <Button onClick={() => respond("ACCEPTED")} disabled={isPending}>
          {t("accept")}
        </Button>
        <Button
          variant="outline"
          onClick={() => respond("DECLINED")}
          disabled={isPending}
        >
          {t("decline")}
        </Button>
      </div>
      {error && (
        <span className="text-sm text-destructive" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
