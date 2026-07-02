"use server";

import { revalidatePath } from "next/cache";
import { requireOrgRole } from "@/server/context/org-context";
import { getStripeConfig, upsertStripeConfig } from "@/server/repositories/payment-provider.repository";
import { encryptSecret } from "@/lib/crypto";
import { stripeConfigSchema } from "@/lib/validations/payment-provider";

export type FormActionState = { error?: string; success?: boolean } | undefined;

export async function saveStripeConfig(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const ctx = await requireOrgRole("ADMIN");

  const parsed = stripeConfigSchema.safeParse({
    secretKey: formData.get("secretKey"),
    publishableKey: formData.get("publishableKey"),
    webhookSecret: formData.get("webhookSecret"),
    isEnabled: formData.get("isEnabled") === "on",
  });

  if (!parsed.success) {
    return { error: "Veuillez vérifier les champs du formulaire." };
  }

  const { secretKey, publishableKey, webhookSecret, isEnabled } = parsed.data;

  const existing = await getStripeConfig(ctx.organizationId);

  if (isEnabled && !secretKey && !existing?.encryptedSecretKey) {
    return { error: "Veuillez renseigner une clé secrète Stripe." };
  }
  if (isEnabled && !webhookSecret && !existing?.webhookSecretEncrypted) {
    return { error: "Veuillez renseigner le secret du webhook Stripe." };
  }

  await upsertStripeConfig(ctx.organizationId, {
    ...(secretKey ? { encryptedSecretKey: encryptSecret(secretKey) } : {}),
    ...(webhookSecret
      ? { webhookSecretEncrypted: encryptSecret(webhookSecret) }
      : {}),
    publishableKey: publishableKey || null,
    isEnabled: isEnabled ?? false,
  });

  revalidatePath("/settings/payment-providers");
  return { success: true };
}
