"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { updateOrganizationProfile } from "@/actions/organization";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { OrganizationModel } from "@/generated/prisma/models";

export function OrganizationProfileForm({
  organization,
}: {
  organization: OrganizationModel;
}) {
  const t = useTranslations("settings.organization");
  const [state, formAction, isPending] = useActionState(
    updateOrganizationProfile,
    undefined,
  );

  return (
    <form action={formAction} className="flex max-w-2xl flex-col gap-8">
      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-muted-foreground">
          {t("sectionGeneral")}
        </h2>
        <Field id="name" name="name" label={t("name")} defaultValue={organization.name} required />
        <Field
          id="legalName"
          name="legalName"
          label={t("legalName")}
          defaultValue={organization.legalName ?? ""}
        />
        <div className="grid grid-cols-2 gap-4">
          <Field
            id="email"
            name="email"
            type="email"
            label={t("email")}
            defaultValue={organization.email ?? ""}
          />
          <Field
            id="phone"
            name="phone"
            label={t("phone")}
            defaultValue={organization.phone ?? ""}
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
          defaultValue={organization.addressLine1 ?? ""}
        />
        <Field
          id="addressLine2"
          name="addressLine2"
          label={t("addressLine2")}
          defaultValue={organization.addressLine2 ?? ""}
        />
        <div className="grid grid-cols-2 gap-4">
          <Field
            id="city"
            name="city"
            label={t("city")}
            defaultValue={organization.city ?? ""}
          />
          <Field
            id="postalCode"
            name="postalCode"
            label={t("postalCode")}
            defaultValue={organization.postalCode ?? ""}
          />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-muted-foreground">
          {t("sectionLegal")}
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <Field id="ice" name="ice" label={t("ice")} defaultValue={organization.ice ?? ""} />
          <div className="grid grid-cols-2 gap-2">
            <Field id="rc" name="rc" label={t("rc")} defaultValue={organization.rc ?? ""} />
            <Field
              id="rcCity"
              name="rcCity"
              label={t("rcCity")}
              defaultValue={organization.rcCity ?? ""}
            />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <Field
            id="ifiscal"
            name="ifiscal"
            label={t("ifiscal")}
            defaultValue={organization.ifiscal ?? ""}
          />
          <Field
            id="patente"
            name="patente"
            label={t("patente")}
            defaultValue={organization.patente ?? ""}
          />
          <Field
            id="cnss"
            name="cnss"
            label={t("cnss")}
            defaultValue={organization.cnss ?? ""}
          />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-muted-foreground">
          {t("sectionBilling")}
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <Field
            id="defaultCurrency"
            name="defaultCurrency"
            label={t("defaultCurrency")}
            defaultValue={organization.defaultCurrency}
            maxLength={3}
            required
          />
        </div>
      </section>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? t("saving") : t("save")}
        </Button>
        {state?.success && (
          <span className="text-sm text-muted-foreground">{t("saved")}</span>
        )}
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
