import { headers } from "next/headers";
import { getTranslations } from "next-intl/server";
import { requireOrgRole } from "@/server/context/org-context";
import { getStripeConfig } from "@/server/repositories/payment-provider.repository";
import { StripeConfigForm } from "@/components/settings/stripe-config-form";

export default async function PaymentProvidersSettingsPage() {
  const ctx = await requireOrgRole("ADMIN");
  const t = await getTranslations("settings.paymentProviders");

  const [config, headerList] = await Promise.all([
    getStripeConfig(ctx.organizationId),
    headers(),
  ]);

  const host = headerList.get("host") ?? "localhost:3000";
  const protocol = host.startsWith("localhost") ? "http" : "https";
  const webhookUrl = `${protocol}://${host}/api/webhooks/stripe/${ctx.organizationId}`;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>
      <div className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-muted-foreground">
          {t("stripeTitle")}
        </h2>
        <StripeConfigForm
          hasSecretKey={Boolean(config?.encryptedSecretKey)}
          hasWebhookSecret={Boolean(config?.webhookSecretEncrypted)}
          publishableKey={config?.publishableKey ?? ""}
          isEnabled={config?.isEnabled ?? false}
          webhookUrl={webhookUrl}
        />
      </div>
    </div>
  );
}
