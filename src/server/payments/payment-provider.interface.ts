import type { PaymentModel } from "@/generated/prisma/models";
import type { PaymentMethod } from "@/generated/prisma/enums";

export type CreatePaymentLinkInput = {
  organizationId: string;
  invoiceId: string;
  amount: string;
  currency: string;
  successUrl: string;
  cancelUrl: string;
  clientEmail?: string | null;
};

export type CreatePaymentLinkResult = {
  checkoutUrl: string;
  providerReferenceId: string;
};

export type RecordManualPaymentInput = {
  organizationId: string;
  invoiceId: string;
  amount: string;
  currency: string;
  method: Extract<PaymentMethod, "BANK_TRANSFER" | "CASH" | "CHECK">;
  reference?: string | null;
  notes?: string | null;
  paidAt: Date;
  recordedByUserId: string;
};

export type WebhookHandleResult = {
  handled: boolean;
  paymentRecorded?: { invoiceId: string; amount: string; paymentId: string };
};

export class NotSupportedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotSupportedError";
  }
}

export interface PaymentProvider {
  readonly type: "STRIPE" | "MANUAL";

  /** Online providers only (Stripe). */
  createPaymentLink(
    input: CreatePaymentLinkInput,
  ): Promise<CreatePaymentLinkResult>;

  /**
   * Verifies the webhook signature using the organization's own webhook
   * secret and, on a successful-payment event, records a Payment and
   * recalculates the invoice balance. Idempotent: safe to call repeatedly
   * for the same event (Stripe retries on non-2xx/timeout).
   */
  handleWebhook(
    organizationId: string,
    rawBody: string,
    signatureHeader: string,
  ): Promise<WebhookHandleResult>;

  /** Manual provider only. */
  recordManualPayment(input: RecordManualPaymentInput): Promise<PaymentModel>;
}
