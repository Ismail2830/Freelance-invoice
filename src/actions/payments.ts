"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import { getPaymentProvider } from "@/server/payments/provider-registry";
import { getInvoiceById } from "@/server/repositories/invoice.repository";
import { manualPaymentSchema } from "@/lib/validations/payment";
import { redirect } from "@/i18n/navigation";

export type FormActionState = { error?: string } | undefined;

export async function recordManualPaymentAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const ctx = await getCurrentOrgContext();

  const parsed = manualPaymentSchema.safeParse({
    invoiceId: formData.get("invoiceId"),
    currency: formData.get("currency"),
    amount: formData.get("amount"),
    method: formData.get("method"),
    paidAt: formData.get("paidAt"),
    reference: formData.get("reference"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return { error: "Veuillez vérifier les champs du formulaire." };
  }

  const { invoiceId, currency, amount, method, paidAt, reference, notes } =
    parsed.data;

  await getPaymentProvider("MANUAL").recordManualPayment({
    organizationId: ctx.organizationId,
    invoiceId,
    amount: amount.toFixed(2),
    currency,
    method,
    reference: reference || null,
    notes: notes || null,
    paidAt: new Date(paidAt),
    recordedByUserId: ctx.userId,
  });

  revalidatePath(`/invoices/${invoiceId}`);
  const locale = await getLocale();
  redirect({ href: `/invoices/${invoiceId}`, locale });
}

export async function createStripeCheckoutAction(
  invoiceId: string,
): Promise<{ url?: string; error?: string }> {
  const ctx = await getCurrentOrgContext();
  const locale = await getLocale();

  const invoice = await getInvoiceById(ctx.organizationId, invoiceId);
  if (!invoice) {
    return { error: "Invoice not found" };
  }

  const headerList = await headers();
  const host = headerList.get("host") ?? "localhost:3000";
  const protocol = host.startsWith("localhost") ? "http" : "https";
  const baseUrl = `${protocol}://${host}`;

  try {
    const result = await getPaymentProvider("STRIPE").createPaymentLink({
      organizationId: ctx.organizationId,
      invoiceId,
      amount: invoice.balanceDue.toString(),
      currency: invoice.currency,
      successUrl: `${baseUrl}/${locale}/invoices/${invoiceId}?payment=success`,
      cancelUrl: `${baseUrl}/${locale}/invoices/${invoiceId}?payment=cancelled`,
      clientEmail: invoice.client.email,
    });
    return { url: result.checkoutUrl };
  } catch (error) {
    if (error instanceof Error) return { error: error.message };
    throw error;
  }
}
