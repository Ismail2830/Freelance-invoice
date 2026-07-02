"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { recordManualPaymentAction } from "@/actions/payments";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function RecordPaymentDialog({
  invoiceId,
  currency,
  balanceDue,
}: {
  invoiceId: string;
  currency: string;
  balanceDue: string;
}) {
  const t = useTranslations("invoices.payments");
  const [open, setOpen] = useState(false);
  const [method, setMethod] = useState("BANK_TRANSFER");
  const [state, formAction, isPending] = useActionState(
    recordManualPaymentAction,
    undefined,
  );

  const [handledState, setHandledState] = useState(state);
  if (state !== handledState) {
    setHandledState(state);
    if (!state?.error) {
      setOpen(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">{t("record")}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("recordTitle")}</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="invoiceId" value={invoiceId} />
          <input type="hidden" name="currency" value={currency} />
          <input type="hidden" name="method" value={method} />

          <div className="flex flex-col gap-2">
            <Label htmlFor="payment-amount">{t("amount")}</Label>
            <Input
              id="payment-amount"
              name="amount"
              type="number"
              min="0.01"
              step="0.01"
              defaultValue={balanceDue}
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="payment-method">{t("method")}</Label>
            <Select value={method} onValueChange={setMethod}>
              <SelectTrigger id="payment-method">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BANK_TRANSFER">{t("method_.BANK_TRANSFER")}</SelectItem>
                <SelectItem value="CASH">{t("method_.CASH")}</SelectItem>
                <SelectItem value="CHECK">{t("method_.CHECK")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="payment-date">{t("paidAt")}</Label>
            <Input
              id="payment-date"
              name="paidAt"
              type="date"
              defaultValue={todayIso()}
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="payment-reference">{t("reference")}</Label>
            <Input id="payment-reference" name="reference" />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="payment-notes">{t("notes")}</Label>
            <textarea
              id="payment-notes"
              name="notes"
              rows={2}
              className="rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            />
          </div>

          {state?.error && (
            <p className="text-sm text-destructive" role="alert">
              {state.error}
            </p>
          )}

          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? t("recording") : t("record")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
