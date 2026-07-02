"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { upsertClient } from "@/actions/clients";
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
import type { ClientModel } from "@/generated/prisma/models";
import type { TaxRateOption } from "@/lib/tax-rate-option";

const NONE_VALUE = "__none__";

export function ClientForm({
  client,
  taxRates,
}: {
  client?: ClientModel;
  taxRates: TaxRateOption[];
}) {
  const t = useTranslations("clients.form");
  const [state, formAction, isPending] = useActionState(upsertClient, undefined);
  const [defaultTaxRateId, setDefaultTaxRateId] = useState(
    client?.defaultTaxRateId ?? "",
  );

  return (
    <form action={formAction} className="flex max-w-2xl flex-col gap-8">
      {client && <input type="hidden" name="id" value={client.id} />}

      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-muted-foreground">
          {t("sectionGeneral")}
        </h2>
        <Field
          id="displayName"
          name="displayName"
          label={t("displayName")}
          defaultValue={client?.displayName ?? ""}
          required
        />
        <Field
          id="companyName"
          name="companyName"
          label={t("companyName")}
          defaultValue={client?.companyName ?? ""}
        />
        <div className="grid grid-cols-2 gap-4">
          <Field
            id="email"
            name="email"
            type="email"
            label={t("email")}
            defaultValue={client?.email ?? ""}
          />
          <Field
            id="phone"
            name="phone"
            label={t("phone")}
            defaultValue={client?.phone ?? ""}
          />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-muted-foreground">
          {t("sectionAddress")}
        </h2>
        <Field
          id="addressLine1"
          name="addressLine1"
          label={t("addressLine1")}
          defaultValue={client?.addressLine1 ?? ""}
        />
        <Field
          id="addressLine2"
          name="addressLine2"
          label={t("addressLine2")}
          defaultValue={client?.addressLine2 ?? ""}
        />
        <div className="grid grid-cols-2 gap-4">
          <Field
            id="city"
            name="city"
            label={t("city")}
            defaultValue={client?.city ?? ""}
          />
          <Field
            id="postalCode"
            name="postalCode"
            label={t("postalCode")}
            defaultValue={client?.postalCode ?? ""}
          />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-muted-foreground">
          {t("sectionLegal")}
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <Field id="ice" name="ice" label={t("ice")} defaultValue={client?.ice ?? ""} />
          <Field
            id="ifiscal"
            name="ifiscal"
            label={t("ifiscal")}
            defaultValue={client?.ifiscal ?? ""}
          />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-muted-foreground">
          {t("sectionBilling")}
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <Field
            id="currency"
            name="currency"
            label={t("currency")}
            defaultValue={client?.currency ?? "MAD"}
            maxLength={3}
            required
          />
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
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="notes">{t("notes")}</Label>
          <textarea
            id="notes"
            name="notes"
            defaultValue={client?.notes ?? ""}
            rows={3}
            className="rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          />
        </div>
      </section>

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

function Field({
  id,
  name,
  label,
  defaultValue,
  type = "text",
  required,
  maxLength,
}: {
  id: string;
  name: string;
  label: string;
  defaultValue: string;
  type?: string;
  required?: boolean;
  maxLength?: number;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
        maxLength={maxLength}
      />
    </div>
  );
}
