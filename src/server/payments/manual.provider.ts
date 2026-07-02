import "server-only";
import { prisma } from "@/server/db/prisma";
import { recalculateInvoiceBalance } from "@/server/payments/invoice-balance.service";
import {
  NotSupportedError,
  type CreatePaymentLinkInput,
  type CreatePaymentLinkResult,
  type PaymentProvider,
  type RecordManualPaymentInput,
  type WebhookHandleResult,
} from "@/server/payments/payment-provider.interface";

export class ManualPaymentProvider implements PaymentProvider {
  readonly type = "MANUAL" as const;

  async createPaymentLink(
    _input: CreatePaymentLinkInput,
  ): Promise<CreatePaymentLinkResult> {
    throw new NotSupportedError(
      "Manual provider does not create payment links",
    );
  }

  async handleWebhook(): Promise<WebhookHandleResult> {
    return { handled: false };
  }

  async recordManualPayment(input: RecordManualPaymentInput) {
    return prisma.$transaction(async (tx) => {
      const payment = await tx.payment.create({
        data: {
          organizationId: input.organizationId,
          invoiceId: input.invoiceId,
          amount: input.amount,
          currency: input.currency,
          method: input.method,
          reference: input.reference || null,
          notes: input.notes || null,
          paidAt: input.paidAt,
          recordedByUserId: input.recordedByUserId,
        },
      });

      await recalculateInvoiceBalance(tx, input.invoiceId);

      return payment;
    });
  }
}
