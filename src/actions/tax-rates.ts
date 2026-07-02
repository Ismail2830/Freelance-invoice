"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/server/db/prisma";
import { requireOrgRole } from "@/server/context/org-context";
import {
  setDefaultTaxRate as setDefaultTaxRateRepo,
  setTaxRateActive,
} from "@/server/repositories/tax-rate.repository";
import { taxRateSchema } from "@/lib/validations/tax-rate";

export type FormActionState = { error?: string; success?: boolean } | undefined;

export async function createTaxRate(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const ctx = await requireOrgRole("ADMIN");

  const parsed = taxRateSchema.safeParse({
    name: formData.get("name"),
    rate: formData.get("rate"),
    isExempt: formData.get("isExempt") === "on",
  });

  if (!parsed.success) {
    return { error: "Veuillez vérifier les champs du formulaire." };
  }

  await prisma.taxRate.create({
    data: {
      organizationId: ctx.organizationId,
      name: parsed.data.name,
      rate: parsed.data.rate,
      isExempt: parsed.data.isExempt ?? false,
    },
  });

  revalidatePath("/settings/tax-rates");
  return { success: true };
}

export async function toggleTaxRateActive(
  taxRateId: string,
  isActive: boolean,
): Promise<void> {
  const ctx = await requireOrgRole("ADMIN");
  await setTaxRateActive(ctx.organizationId, taxRateId, isActive);
  revalidatePath("/settings/tax-rates");
}

export async function setDefaultTaxRate(taxRateId: string): Promise<void> {
  const ctx = await requireOrgRole("ADMIN");
  await setDefaultTaxRateRepo(ctx.organizationId, taxRateId);
  revalidatePath("/settings/tax-rates");
}
