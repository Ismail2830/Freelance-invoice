"use server";

import { revalidatePath } from "next/cache";
import { getCurrentOrgContext } from "@/server/context/org-context";
import {
  createClient,
  setClientActive,
  updateClient,
} from "@/server/repositories/client.repository";
import { clientSchema } from "@/lib/validations/client";
import { redirect } from "@/i18n/navigation";
import { getLocale } from "next-intl/server";

export type FormActionState = { error?: string } | undefined;

function nullableString(value: string | undefined): string | null {
  if (!value || value.trim() === "") return null;
  return value.trim();
}

export async function upsertClient(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const ctx = await getCurrentOrgContext();

  const parsed = clientSchema.safeParse({
    displayName: formData.get("displayName"),
    companyName: formData.get("companyName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    addressLine1: formData.get("addressLine1"),
    addressLine2: formData.get("addressLine2"),
    city: formData.get("city"),
    postalCode: formData.get("postalCode"),
    ice: formData.get("ice"),
    ifiscal: formData.get("ifiscal"),
    currency: formData.get("currency"),
    defaultTaxRateId: formData.get("defaultTaxRateId"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return { error: "Veuillez vérifier les champs du formulaire." };
  }

  const data = parsed.data;
  const clientId = formData.get("id");

  const baseFields = {
    displayName: data.displayName,
    companyName: nullableString(data.companyName),
    email: nullableString(data.email),
    phone: nullableString(data.phone),
    addressLine1: nullableString(data.addressLine1),
    addressLine2: nullableString(data.addressLine2),
    city: nullableString(data.city),
    postalCode: nullableString(data.postalCode),
    ice: nullableString(data.ice),
    ifiscal: nullableString(data.ifiscal),
    currency: data.currency.toUpperCase(),
    notes: nullableString(data.notes),
  };

  if (typeof clientId === "string" && clientId) {
    const updated = await updateClient(ctx.organizationId, clientId, {
      ...baseFields,
      defaultTaxRate: data.defaultTaxRateId
        ? { connect: { id: data.defaultTaxRateId } }
        : { disconnect: true },
    });
    if (!updated) return { error: "Client introuvable." };
  } else {
    await createClient(ctx.organizationId, {
      ...baseFields,
      ...(data.defaultTaxRateId
        ? { defaultTaxRate: { connect: { id: data.defaultTaxRateId } } }
        : {}),
    });
  }

  revalidatePath("/clients");
  const locale = await getLocale();
  redirect({ href: "/clients", locale });
}

export async function toggleClientActive(
  clientId: string,
  isActive: boolean,
): Promise<void> {
  const ctx = await getCurrentOrgContext();
  await setClientActive(ctx.organizationId, clientId, isActive);
  revalidatePath("/clients");
}
