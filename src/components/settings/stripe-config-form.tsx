"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { saveStripeConfig } from "@/actions/payment-providers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function StripeConfigForm({
  hasSecretKey,
  hasWebhookSecret,
  publishableKey,
  isEnabled,
  webhookUrl,
}: {
  hasSecretKey: boolean;
  hasWebhookSecret: boolean;
  publishableKey: string;
  isEnabled: boolean;
  webhookUrl: string;
}) {
  const t = useTranslations("settings.paymentProviders");
  const [state, formAction, isPending] = useActionState(
    saveStripeConfig,
    undefined,
  );

  return (
    <form action={formAction} className="flex max-w-xl flex-col gap-4">
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="isEnabled"
          defaultChecked={isEnabled}
          className="size-4"
        />
        {t("enable")}
      </label>

      <div className="flex flex-col gap-2">
        <Label htmlFor="secretKey">
          {t("secretKey")}
          {hasSecretKey && (
            <span className="ms-2 text-xs text-muted-foreground">
              ({t("secretKeyCurrent")})
            </span>
          )}
        </Label>
        <Input
          id="secretKey"
          name="secretKey"
          type="password"
          placeholder={t("secretKeyPlaceholder")}
          autoComplete="off"
        />
        {hasSecretKey && (
          <p className="text-xs text-muted-foreground">{t("secretKeyHint")}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="publishableKey">{t("publishableKey")}</Label>
        <Input
          id="publishableKey"
          name="publishableKey"
          defaultValue={publishableKey}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="webhookSecret">{t("webhookSecret")}</Label>
        <Input
          id="webhookSecret"
          name="webhookSecret"
          type="password"
          autoComplete="off"
        />
        {hasWebhookSecret && (
          <p className="text-xs text-muted-foreground">
            {t("webhookSecretHint")}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1 rounded-md bg-muted/50 p-3">
        <p className="text-xs text-muted-foreground">{t("webhookUrl")}</p>
        <code className="text-xs break-all">{webhookUrl}</code>
      </div>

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
