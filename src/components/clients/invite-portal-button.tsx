"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { inviteClientToPortalAction } from "@/actions/client-portal";
import { Button } from "@/components/ui/button";

export function InvitePortalButton({
  clientId,
  alreadyInvited,
}: {
  clientId: string;
  alreadyInvited: boolean;
}) {
  const t = useTranslations("clients.portal");
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ error?: string; email?: string } | null>(
    null,
  );

  function onClick() {
    startTransition(async () => {
      const response = await inviteClientToPortalAction(clientId);
      setResult(response);
    });
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <Button variant="outline" size="sm" onClick={onClick} disabled={isPending}>
        {isPending ? t("inviting") : alreadyInvited ? t("resend") : t("invite")}
      </Button>
      {result?.error && (
        <span className="text-sm text-destructive" role="alert">
          {result.error}
        </span>
      )}
      {result?.email && (
        <span className="text-sm text-muted-foreground">
          {t("invited", { email: result.email })}
        </span>
      )}
    </div>
  );
}
