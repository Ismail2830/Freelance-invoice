import "server-only";
import Stripe from "stripe";
import { prisma } from "@/server/db/prisma";
import { decryptSecret } from "@/lib/crypto";
import { toDecimal } from "@/lib/money";
import { recalculateInvoiceBalance } from "@/server/payments/invoice-balance.service";
import { getStripeConfig } from "@/server/repositories/payment-provider.repository";
import {
  NotSupportedError,
  type CreatePaymentLinkInput,
  type CreatePaymentLinkResult,
  type PaymentProvider,
  type RecordManualPaymentInput,
  type WebhookHandleResult,
} from "@/server/payments/payment-provider.interface";
import type { PaymentModel } from "@/generated/prisma/models";

function toMinorUnits(amount: string): number {
  return toDecimal(amount).mul(100).round().toNumber();
}

export class StripePaymentProvider implements PaymentProvider {
  readonly type = "STRIPE" as const;

  async createPaymentLink(
    input: CreatePaymentLinkInput,
  ): Promise<CreatePaymentLinkResult> {
    const config = await getStripeConfig(input.organizationId);
    if (!config?.isEnabled || !config.encryptedSecretKey) {
      throw new Error("Stripe is not configured for this organization");
    }

    const stripe = new Stripe(decryptSecret(config.encryptedSecretKey));

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: input.currency.toLowerCase(),
            unit_amount: toMinorUnits(input.amount),
            product_data: { name: `Invoice payment` },
          },
          quantity: 1,
        },
      ],
      success_url: input.successUrl,
      cancel_url: input.cancelUrl,
      customer_email: input.clientEmail ?? undefined,
      metadata: {
        organizationId: input.organizationId,
        invoiceId: input.invoiceId,
      },
    });

    if (!session.url) {
      throw new Error("Stripe did not return a checkout URL");
    }

    return { checkoutUrl: session.url, providerReferenceId: session.id };
  }

  async handleWebhook(
    organizationId: string,
    rawBody: string,
    signatureHeader: string,
  ): Promise<WebhookHandleResult> {
    const config = await getStripeConfig(organizationId);
    if (
      !config?.isEnabled ||
      !config.encryptedSecretKey ||
      !config.webhookSecretEncrypted
    ) {
      return { handled: false };
    }

    const stripe = new Stripe(decryptSecret(config.encryptedSecretKey));
    const webhookSecret = decryptSecret(config.webhookSecretEncrypted);

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(
        rawBody,
        signatureHeader,
        webhookSecret,
      );
    } catch {
      throw new Error("Invalid Stripe webhook signature");
    }

    if (event.type !== "checkout.session.completed") {
      return { handled: false };
    }

    const session = event.data.object as Stripe.Checkout.Session;
    const invoiceId = session.metadata?.invoiceId;
    const paymentIntentId = session.payment_intent as string | null;

    if (!invoiceId || !paymentIntentId) {
      return { handled: false };
    }

    const existing = await prisma.payment.findUnique({
      where: { stripePaymentIntentId: paymentIntentId },
    });
    if (existing) {
      return {
        handled: true,
        paymentRecorded: {
          invoiceId,
          amount: existing.amount.toString(),
          paymentId: existing.id,
        },
      };
    }

    const amount = ((session.amount_total ?? 0) / 100).toFixed(2);

    const payment = await prisma.$transaction(async (tx) => {
      const created = await tx.payment.create({
        data: {
          organizationId,
          invoiceId,
          amount,
          currency: (session.currency ?? "mad").toUpperCase(),
          method: "STRIPE",
          paidAt: new Date(),
          stripePaymentIntentId: paymentIntentId,
        },
      });
      await recalculateInvoiceBalance(tx, invoiceId);
      return created;
    });

    return {
      handled: true,
      paymentRecorded: { invoiceId, amount, paymentId: payment.id },
    };
  }

  async recordManualPayment(
    _input: RecordManualPaymentInput,
  ): Promise<PaymentModel> {
    throw new NotSupportedError(
      "Stripe provider does not support manual payment recording",
    );
  }
}
