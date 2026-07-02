"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { getCurrentOrgContext, requireOrgRole } from "@/server/context/org-context";
import {
  createRecurringProfile,
  updateRecurringProfile,
  setRecurringProfileStatus,
  deleteRecurringProfile,
} from "@/server/repositories/recurring-invoice.repository";
import { generateRecurringInvoiceNow } from "@/server/recurring/generate-recurring-invoices.service";
import { recurringInvoiceSchema } from "@/lib/validations/recurring-invoice";
import { redirect } from "@/i18n/navigation";

export type FormActionState = { error?: string } | undefined;

export async function upsertRecurringProfile(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const ctx = await requireOrgRole("ADMIN");

  const linesRaw = formData.get("linesJson");
  let parsedLines: unknown;
  try {
    parsedLines = JSON.parse(typeof linesRaw === "string" ? linesRaw : "[]");
  } catch {
    return { error: "Lignes invalides." };
  }

  const parsed = recurringInvoiceSchema.safeParse({
    name: formData.get("name"),
    clientId: formData.get("clientId"),
    currency: formData.get("currency"),
    frequency: formData.get("frequency"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
    dueInDays: formData.get("dueInDays"),
    autoFinalize: formData.get("autoFinalize") === "on",
    notes: formData.get("notes"),
    termsAndConditions: formData.get("termsAndConditions"),
    lines: parsedLines,
  });

  if (!parsed.success) {
    return { error: "Veuillez vérifier les champs du formulaire." };
  }

  const profileId = formData.get("id");
  let resultId: string;

  if (typeof profileId === "string" && profileId) {
    const updated = await updateRecurringProfile(
      ctx.organizationId,
      profileId,
      parsed.data,
    );
    if (!updated) return { error: "Profil introuvable." };
    resultId = updated.id;
  } else {
    const created = await createRecurringProfile(ctx.organizationId, parsed.data);
    resultId = created.id;
  }

  revalidatePath("/recurring-invoices");
  const locale = await getLocale();
  redirect({ href: `/recurring-invoices/${resultId}`, locale });
}

export async function pauseRecurringProfileAction(profileId: string): Promise<void> {
  const ctx = await requireOrgRole("ADMIN");
  await setRecurringProfileStatus(ctx.organizationId, profileId, "PAUSED");
  revalidatePath(`/recurring-invoices/${profileId}`);
}

export async function resumeRecurringProfileAction(profileId: string): Promise<void> {
  const ctx = await requireOrgRole("ADMIN");
  await setRecurringProfileStatus(ctx.organizationId, profileId, "ACTIVE");
  revalidatePath(`/recurring-invoices/${profileId}`);
}

export async function endRecurringProfileAction(profileId: string): Promise<void> {
  const ctx = await requireOrgRole("ADMIN");
  await setRecurringProfileStatus(ctx.organizationId, profileId, "ENDED");
  revalidatePath(`/recurring-invoices/${profileId}`);
}

export async function deleteRecurringProfileAction(profileId: string): Promise<void> {
  const ctx = await requireOrgRole("ADMIN");
  await deleteRecurringProfile(ctx.organizationId, profileId);
  revalidatePath("/recurring-invoices");
  const locale = await getLocale();
  redirect({ href: "/recurring-invoices", locale });
}

export async function generateRecurringInvoiceNowAction(
  profileId: string,
): Promise<{ error?: string; invoiceId?: string }> {
  const ctx = await getCurrentOrgContext();
  const result = await generateRecurringInvoiceNow(ctx.organizationId, profileId);
  if (!result) return { error: "Ce profil n'est pas actif ou est introuvable." };
  revalidatePath(`/recurring-invoices/${profileId}`);
  revalidatePath("/invoices");
  return { invoiceId: result.invoiceId };
}
