"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import {
  convertEstimateToInvoice,
  createDraftEstimate,
  deleteDraftEstimate,
  setEstimateStatus,
  updateDraftEstimate,
} from "@/server/repositories/estimate.repository";
import { assignEstimateNumber } from "@/server/numbering/estimate-numbering.service";
import { estimateSchema } from "@/lib/validations/estimate";
import { redirect } from "@/i18n/navigation";
import type { EstimateStatus } from "@/generated/prisma/enums";

export type FormActionState = { error?: string } | undefined;

export async function upsertDraftEstimate(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const ctx = await getCurrentOrgContext();

  const linesRaw = formData.get("linesJson");
  let parsedLines: unknown;
  try {
    parsedLines = JSON.parse(typeof linesRaw === "string" ? linesRaw : "[]");
  } catch {
    return { error: "Lignes de devis invalides." };
  }

  const parsed = estimateSchema.safeParse({
    clientId: formData.get("clientId"),
    currency: formData.get("currency"),
    issueDate: formData.get("issueDate"),
    expiryDate: formData.get("expiryDate"),
    notes: formData.get("notes"),
    lines: parsedLines,
  });

  if (!parsed.success) {
    return { error: "Veuillez vérifier les champs du formulaire." };
  }

  const estimateId = formData.get("id");
  let resultId: string;

  if (typeof estimateId === "string" && estimateId) {
    try {
      const updated = await updateDraftEstimate(
        ctx.organizationId,
        estimateId,
        parsed.data,
      );
      if (!updated) return { error: "Devis introuvable." };
      resultId = updated.id;
    } catch (error) {
      if (error instanceof Error) return { error: error.message };
      throw error;
    }
  } else {
    const created = await createDraftEstimate(ctx.organizationId, parsed.data);
    resultId = created.id;
  }

  revalidatePath("/estimates");
  const locale = await getLocale();
  redirect({ href: `/estimates/${resultId}`, locale });
}

export async function finalizeEstimateAction(estimateId: string): Promise<void> {
  const ctx = await getCurrentOrgContext();
  await assignEstimateNumber(ctx.organizationId, estimateId);
  revalidatePath("/estimates");
  revalidatePath(`/estimates/${estimateId}`);
}

export async function markEstimateStatusAction(
  estimateId: string,
  status: EstimateStatus,
): Promise<void> {
  const ctx = await getCurrentOrgContext();
  await setEstimateStatus(ctx.organizationId, estimateId, status);
  revalidatePath("/estimates");
  revalidatePath(`/estimates/${estimateId}`);
}

export async function deleteDraftEstimateAction(
  estimateId: string,
): Promise<void> {
  const ctx = await getCurrentOrgContext();
  await deleteDraftEstimate(ctx.organizationId, estimateId);
  revalidatePath("/estimates");
  const locale = await getLocale();
  redirect({ href: "/estimates", locale });
}

export async function convertEstimateToInvoiceAction(
  estimateId: string,
): Promise<void> {
  const ctx = await getCurrentOrgContext();
  const invoice = await convertEstimateToInvoice(ctx.organizationId, estimateId);
  if (!invoice) return;

  revalidatePath("/estimates");
  revalidatePath(`/estimates/${estimateId}`);
  revalidatePath("/invoices");
  const locale = await getLocale();
  redirect({ href: `/invoices/${invoice.id}`, locale });
}
