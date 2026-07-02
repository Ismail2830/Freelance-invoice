"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { createStripeCheckoutAction } from "@/actions/payments";
import { Button } from "@/components/ui/button";
import { CreditCard } from "lucide-react";

export function PayOnlineButton({ invoiceId }: { invoiceId: string }) {
  const t = useTranslations("invoices.payments");
  const [isPending, startTransition] = useTransition();

  function onClick() {
    startTransition(async () => {
      const result = await createStripeCheckoutAction(invoiceId);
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
