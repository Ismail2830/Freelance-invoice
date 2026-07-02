"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import {
  createDraftInvoice,
  deleteDraftInvoice,
  updateDraftInvoice,
  voidInvoice,
} from "@/server/repositories/invoice.repository";
import { assignInvoiceNumber } from "@/server/numbering/invoice-numbering.service";
import { invoiceSchema } from "@/lib/validations/invoice";
import { redirect } from "@/i18n/navigation";

export type FormActionState = { error?: string } | undefined;

export async function upsertDraftInvoice(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const ctx = await getCurrentOrgContext();

  const linesRaw = formData.get("linesJson");
  let parsedLines: unknown;
  try {
    parsedLines = JSON.parse(typeof linesRaw === "string" ? linesRaw : "[]");
  } catch {
    return { error: "Lignes de facture invalides." };
  }

  const parsed = invoiceSchema.safeParse({
    clientId: formData.get("clientId"),
    currency: formData.get("currency"),
    issueDate: formData.get("issueDate"),
    dueDate: formData.get("dueDate"),
    notes: formData.get("notes"),
    termsAndConditions: formData.get("termsAndConditions"),
    lines: parsedLines,
  });

  if (!parsed.success) {
    return { error: "Veuillez vérifier les champs du formulaire." };
  }

  const invoiceId = formData.get("id");
  let resultId: string;

  if (typeof invoiceId === "string" && invoiceId) {
    try {
      const updated = await updateDraftInvoice(
        ctx.organizationId,
        invoiceId,
        parsed.data,
      );
      if (!updated) return { error: "Facture introuvable." };
      resultId = updated.id;
    } catch (error) {
      if (error instanceof Error) return { error: error.message };
      throw error;
    }
  } else {
    const created = await createDraftInvoice(ctx.organizationId, parsed.data);
    resultId = created.id;
  }

  revalidatePath("/invoices");
  const locale = await getLocale();
  redirect({ href: `/invoices/${resultId}`, locale });
}

export async function finalizeInvoiceAction(invoiceId: string): Promise<void> {
  const ctx = await getCurrentOrgContext();
  await assignInvoiceNumber(ctx.organizationId, invoiceId);
  revalidatePath("/invoices");
  revalidatePath(`/invoices/${invoiceId}`);
}

export async function voidInvoiceAction(
  invoiceId: string,
  reason: string,
): Promise<void> {
  const ctx = await getCurrentOrgContext();
  await voidInvoice(ctx.organizationId, invoiceId, reason);
  revalidatePath("/invoices");
  revalidatePath(`/invoices/${invoiceId}`);
}

export async function deleteDraftInvoiceAction(
  invoiceId: string,
): Promise<void> {
  const ctx = await getCurrentOrgContext();
  await deleteDraftInvoice(ctx.organizationId, invoiceId);
  revalidatePath("/invoices");
  const locale = await getLocale();
  redirect({ href: "/invoices", locale });
}
