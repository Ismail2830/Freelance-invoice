"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { deleteDraftInvoiceAction } from "@/actions/invoices";
import { Button } from "@/components/ui/button";

export function DeleteDraftButton({ invoiceId }: { invoiceId: string }) {
  const t = useTranslations("invoices.detail");
  const [isPending, startTransition] = useTransition();

  function onClick() {
    if (!window.confirm(t("confirm"))) return;
    startTransition(() => deleteDraftInvoiceAction(invoiceId));
  }

  return (
    <Button variant="ghost" onClick={onClick} disabled={isPending}>
      {t("delete")}
    </Button>
  );
}
