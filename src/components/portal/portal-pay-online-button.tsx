"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { createPortalStripeCheckoutAction } from "@/actions/portal";
import { Button } from "@/components/ui/button";
import { CreditCard } from "lucide-react";

export function PortalPayOnlineButton({ invoiceId }: { invoiceId: string }) {
  const t = useTranslations("portal.invoice");
  const [isPending, startTransition] = useTransition();

  function onClick() {
    startTransition(async () => {
      const result = await createPortalStripeCheckoutAction(invoiceId);
      if (result.url) {
        window.location.href = result.url;
      } else if (result.error) {
        window.alert(result.error);
      }
    });
  }

  return (
    <Button onClick={onClick} disabled={isPending}>
      <CreditCard className="size-4" />
      {isPending ? t("redirecting") : t("payOnline")}
    </Button>
  );
}
