"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { createTaxRate } from "@/actions/tax-rates";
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
import { Plus } from "lucide-react";

export function AddTaxRateDialog() {
  const t = useTranslations("settings.taxRates");
  const [open, setOpen] = useState(false);
  const [state, formAction, isPending] = useActionState(createTaxRate, undefined);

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
        <Button size="sm">
          <Plus className="size-4" />
          {t("addRate")}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("addRateTitle")}</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="rate-name">{t("name")}</Label>
            <Input id="rate-name" name="name" required />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="rate-value">{t("rate")}</Label>
            <Input
              id="rate-value"
              name="rate"
              type="number"
              min="0"
              max="100"
              step="0.01"
              defaultValue="0"
              required
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isExempt" className="size-4" />
            {t("isExempt")}
          </label>
          {state?.error && (
            <p className="text-sm text-destructive" role="alert">
              {state.error}
            </p>
          )}
          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? t("creating") : t("create")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
