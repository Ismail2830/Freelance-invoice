import "server-only";
import { prisma } from "@/server/db/prisma";

export function getStripeConfig(organizationId: string) {
  return prisma.paymentProviderConfig.findUnique({
    where: { organizationId_provider: { organizationId, provider: "STRIPE" } },
  });
}

export function upsertStripeConfig(
  organizationId: string,
  data: {
    encryptedSecretKey?: string;
    publishableKey?: string | null;
    webhookSecretEncrypted?: string;
    isEnabled: boolean;
  },
) {
  return prisma.paymentProviderConfig.upsert({
    where: { organizationId_provider: { organizationId, provider: "STRIPE" } },
    create: { organizationId, provider: "STRIPE", ...data },
    update: data,
  });
}
