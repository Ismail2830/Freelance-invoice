"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { finalizeInvoiceAction } from "@/actions/invoices";
import { Button } from "@/components/ui/button";

export function FinalizeInvoiceButton({ invoiceId }: { invoiceId: string }) {
  const t = useTranslations("invoices.detail");
  const [isPending, startTransition] = useTransition();

  function onClick() {
    if (!window.confirm(t("finalizeConfirm"))) return;
    startTransition(() => finalizeInvoiceAction(invoiceId));
  }

  return (
    <Button onClick={onClick} disabled={isPending}>
      {isPending ? t("finalizing") : t("finalize")}
    </Button>
  );
}
