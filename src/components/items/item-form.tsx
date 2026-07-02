"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { upsertItem } from "@/actions/items";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ItemModel } from "@/generated/prisma/models";
import type { TaxRateOption } from "@/lib/tax-rate-option";

const NONE_VALUE = "__none__";

export function ItemForm({
  item,
  taxRates,
}: {
  item?: Omit<ItemModel, "unitPrice"> & { unitPrice: string };
  taxRates: TaxRateOption[];
}) {
  const t = useTranslations("items.form");
  const [state, formAction, isPending] = useActionState(upsertItem, undefined);
  const [defaultTaxRateId, setDefaultTaxRateId] = useState(
    item?.defaultTaxRateId ?? "",
  );

  return (
    <form action={formAction} className="flex max-w-2xl flex-col gap-6">
      {item && <input type="hidden" name="id" value={item.id} />}

      <div className="flex flex-col gap-2">
        <Label htmlFor="name">{t("name")}</Label>
        <Input id="name" name="name" defaultValue={item?.name ?? ""} required />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="description">{t("description")}</Label>
        <textarea
          id="description"
          name="description"
          defaultValue={item?.description ?? ""}
          rows={3}
          className="rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="sku">{t("sku")}</Label>
          <Input id="sku" name="sku" defaultValue={item?.sku ?? ""} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="unit">{t("unit")}</Label>
          <Input
            id="unit"
            name="unit"
            placeholder={t("unitPlaceholder")}
            defaultValue={item?.unit ?? ""}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="unitPrice">{t("unitPrice")}</Label>
          <Input
            id="unitPrice"
            name="unitPrice"
            type="number"
            min="0"
            step="0.01"
            defaultValue={item?.unitPrice ?? "0"}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="currency">{t("currency")}</Label>
          <Input
            id="currency"
            name="currency"
            maxLength={3}
            defaultValue={item?.currency ?? "MAD"}
            required
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="defaultTaxRateId">{t("defaultTaxRate")}</Label>
        <input type="hidden" name="defaultTaxRateId" value={defaultTaxRateId} />
        <Select
          value={defaultTaxRateId || NONE_VALUE}
          onValueChange={(value) =>
            setDefaultTaxRateId(value === NONE_VALUE ? "" : value)
          }
        >
          <SelectTrigger id="defaultTaxRateId">
            <SelectValue placeholder={t("none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE_VALUE}>{t("none")}</SelectItem>
            {taxRates.map((rate) => (
              <SelectItem key={rate.id} value={rate.id}>
                {rate.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? t("saving") : t("save")}
        </Button>
        {state?.error && (
          <span className="text-sm text-destructive" role="alert">
            {state.error}
          </span>
        )}
      </div>
    </form>
  );
}
