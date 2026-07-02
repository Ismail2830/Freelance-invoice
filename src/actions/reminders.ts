"use server";

import { revalidatePath } from "next/cache";
import { requireOrgRole, getCurrentOrgContext } from "@/server/context/org-context";
import { prisma } from "@/server/db/prisma";
import { sendManualReminder } from "@/server/reminders/send-due-reminders.service";

export type FormActionState = { error?: string } | undefined;

function parseDaysList(raw: FormDataEntryValue | null): number[] {
  if (typeof raw !== "string") return [];
  return raw
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => Number(part))
    .filter((n) => Number.isInteger(n) && n > 0);
}

export async function saveReminderSettings(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const ctx = await requireOrgRole("ADMIN");

  const remindersEnabled = formData.get("remindersEnabled") === "on";
  const reminderDaysBeforeDue = parseDaysList(formData.get("daysBeforeDue"));
  const reminderDaysAfterDue = parseDaysList(formData.get("daysAfterDue"));

  await prisma.organization.update({
    where: { id: ctx.organizationId },
    data: { remindersEnabled, reminderDaysBeforeDue, reminderDaysAfterDue },
  });

  revalidatePath("/settings/reminders");
  return undefined;
}

export async function sendInvoiceReminderAction(
  invoiceId: string,
): Promise<{ error?: string; ok?: boolean }> {
  const ctx = await getCurrentOrgContext();
  const result = await sendManualReminder(ctx.organizationId, invoiceId);
  if (!result.ok) return { error: result.error };
  revalidatePath(`/invoices/${invoiceId}`);
  return { ok: true };
}
