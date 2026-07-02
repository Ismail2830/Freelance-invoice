import "server-only";
import { ManualPaymentProvider } from "@/server/payments/manual.provider";
import { StripePaymentProvider } from "@/server/payments/stripe.provider";
import type { PaymentProvider } from "@/server/payments/payment-provider.interface";
import type { PaymentProviderType } from "@/generated/prisma/enums";

const registry: Record<PaymentProviderType, PaymentProvider> = {
  STRIPE: new StripePaymentProvider(),
  MANUAL: new ManualPaymentProvider(),
};

export function getPaymentProvider(type: PaymentProviderType): PaymentProvider {
  return registry[type];
}
