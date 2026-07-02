"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { getLocale } from "next-intl/server";
import { getCurrentPortalContext, findGrantForClient } from "@/server/context/portal-context";
import { getPaymentProvider } from "@/server/payments/provider-registry";
import { prisma } from "@/server/db/prisma";
import { getPortalInvoiceById, getPortalEstimateById } from "@/server/repositories/portal.repository";

export async function createPortalStripeCheckoutAction(
  invoiceId: string,
): Promise<{ url?: string; error?: string }> {
  const ctx = await getCurrentPortalContext();
  const locale = await getLocale();

  const invoice = await getPortalInvoiceById(ctx.accessGrants, invoiceId);
  if (!invoice) {
    return { error: "Facture introuvable." };
  }

  const headerList = await headers();
  const host = headerList.get("host") ?? "localhost:3000";
  const protocol = host.startsWith("localhost") ? "http" : "https";
  const baseUrl = `${protocol}://${host}`;

  try {
    const result = await getPaymentProvider("STRIPE").createPaymentLink({
      organizationId: invoice.organizationId,
      invoiceId,
      amount: invoice.balanceDue.toString(),
      currency: invoice.currency,
      successUrl: `${baseUrl}/${locale}/portal/invoices/${invoiceId}?payment=success`,
      cancelUrl: `${baseUrl}/${locale}/portal/invoices/${invoiceId}?payment=cancelled`,
      clientEmail: invoice.client.email,
    });
    return { url: result.checkoutUrl };
  } catch (error) {
    if (error instanceof Error) return { error: error.message };
    throw error;
  }
}

export async function respondToEstimateAction(
  estimateId: string,
  response: "ACCEPTED" | "DECLINED",
): Promise<{ error?: string; ok?: boolean }> {
  const ctx = await getCurrentPortalContext();

  const estimate = await getPortalEstimateById(ctx.accessGrants, estimateId);
  if (!estimate) return { error: "Devis introuvable." };

  const grant = findGrantForClient(ctx, estimate.organizationId, estimate.clientId);
  if (!grant) return { error: "Accès refusé." };

  if (estimate.status !== "SENT") {
    return { error: "Ce devis ne peut plus être modifié." };
  }

  await prisma.estimate.update({
    where: { id: estimate.id },
    data: { status: response },
  });

  revalidatePath(`/portal/estimates/${estimateId}`);
  revalidatePath("/portal");
  return { ok: true };
}
