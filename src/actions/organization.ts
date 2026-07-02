"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/server/db/prisma";
import { requireOrgRole } from "@/server/context/org-context";
import {
  addMemberSchema,
  organizationProfileSchema,
} from "@/lib/validations/organization";

export type FormActionState = { error?: string; success?: boolean } | undefined;

function nullableString(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string" || value.trim() === "") return null;
  return value.trim();
}

export async function updateOrganizationProfile(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const ctx = await requireOrgRole("ADMIN");

  const parsed = organizationProfileSchema.safeParse({
    name: formData.get("name"),
    legalName: formData.get("legalName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    addressLine1: formData.get("addressLine1"),
    addressLine2: formData.get("addressLine2"),
    city: formData.get("city"),
    postalCode: formData.get("postalCode"),
    ice: formData.get("ice"),
    rc: formData.get("rc"),
    rcCity: formData.get("rcCity"),
    ifiscal: formData.get("ifiscal"),
    patente: formData.get("patente"),
    cnss: formData.get("cnss"),
    defaultCurrency: formData.get("defaultCurrency"),
  });

  if (!parsed.success) {
    return { error: "Veuillez vérifier les champs du formulaire." };
  }

  const data = parsed.data;

  await prisma.organization.update({
    where: { id: ctx.organizationId },
    data: {
      name: data.name,
      legalName: nullableString(data.legalName ?? null),
      email: nullableString(data.email ?? null),
      phone: nullableString(data.phone ?? null),
      addressLine1: nullableString(data.addressLine1 ?? null),
      addressLine2: nullableString(data.addressLine2 ?? null),
      city: nullableString(data.city ?? null),
      postalCode: nullableString(data.postalCode ?? null),
      ice: nullableString(data.ice ?? null),
      rc: nullableString(data.rc ?? null),
      rcCity: nullableString(data.rcCity ?? null),
      ifiscal: nullableString(data.ifiscal ?? null),
      patente: nullableString(data.patente ?? null),
      cnss: nullableString(data.cnss ?? null),
      defaultCurrency: data.defaultCurrency.toUpperCase(),
    },
  });

  revalidatePath("/settings/organization");
  return { success: true };
}

export async function addMember(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const ctx = await requireOrgRole("ADMIN");

  const parsed = addMemberSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    return { error: "Veuillez vérifier les champs du formulaire." };
  }

  const { name, email, password, role } = parsed.data;

  const existingUser = await prisma.user.findUnique({ where: { email } });
  const passwordHash = await bcrypt.hash(password, 12);

  if (existingUser) {
    const existingMembership = await prisma.membership.findUnique({
      where: {
        userId_organizationId: {
          userId: existingUser.id,
          organizationId: ctx.organizationId,
        },
      },
    });
    if (existingMembership) {
      return { error: "Cette personne est déjà membre de l'entreprise." };
    }

    await prisma.membership.create({
      data: { userId: existingUser.id, organizationId: ctx.organizationId, role },
    });
  } else {
    await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({ data: { email, name, passwordHash } });
      await tx.membership.create({
        data: { userId: user.id, organizationId: ctx.organizationId, role },
      });
    });
  }

  revalidatePath("/settings/members");
  return { success: true };
}

export async function removeMember(membershipId: string): Promise<void> {
  const ctx = await requireOrgRole("ADMIN");

  const membership = await prisma.membership.findFirst({
    where: { id: membershipId, organizationId: ctx.organizationId },
  });

  if (!membership || membership.role === "OWNER") {
    return;
  }

  await prisma.membership.delete({ where: { id: membershipId } });
  revalidatePath("/settings/members");
}
