"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import {
  createItem,
  setItemActive,
  updateItem,
} from "@/server/repositories/item.repository";
import { itemSchema } from "@/lib/validations/item";
import { redirect } from "@/i18n/navigation";

export type FormActionState = { error?: string } | undefined;

function nullableString(value: string | undefined): string | null {
  if (!value || value.trim() === "") return null;
  return value.trim();
}

export async function upsertItem(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const ctx = await getCurrentOrgContext();

  const parsed = itemSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    sku: formData.get("sku"),
    unitPrice: formData.get("unitPrice"),
    currency: formData.get("currency"),
    defaultTaxRateId: formData.get("defaultTaxRateId"),
    unit: formData.get("unit"),
  });

  if (!parsed.success) {
    return { error: "Veuillez vérifier les champs du formulaire." };
  }

  const data = parsed.data;
  const itemId = formData.get("id");

  const baseFields = {
    name: data.name,
    description: nullableString(data.description),
    sku: nullableString(data.sku),
    unitPrice: data.unitPrice,
    currency: data.currency.toUpperCase(),
    unit: nullableString(data.unit),
  };

  if (typeof itemId === "string" && itemId) {
    const updated = await updateItem(ctx.organizationId, itemId, {
      ...baseFields,
      defaultTaxRate: data.defaultTaxRateId
        ? { connect: { id: data.defaultTaxRateId } }
        : { disconnect: true },
    });
    if (!updated) return { error: "Article introuvable." };
  } else {
    await createItem(ctx.organizationId, {
      ...baseFields,
      ...(data.defaultTaxRateId
        ? { defaultTaxRate: { connect: { id: data.defaultTaxRateId } } }
        : {}),
    });
  }

  revalidatePath("/items");
  const locale = await getLocale();
  redirect({ href: "/items", locale });
}

export async function toggleItemActive(
  itemId: string,
  isActive: boolean,
): Promise<void> {
  const ctx = await getCurrentOrgContext();
  await setItemActive(ctx.organizationId, itemId, isActive);
  revalidatePath("/items");
}
