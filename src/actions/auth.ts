"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { getLocale } from "next-intl/server";
import { prisma } from "@/server/db/prisma";
import { signIn, signOut } from "@/server/auth/auth";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import { slugify } from "@/lib/slug";

export async function logout(): Promise<void> {
  const locale = await getLocale();
  await signOut({ redirectTo: `/${locale}/login` });
}

export type LoginState = { error?: string } | undefined;

export async function loginWithCredentials(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "Veuillez vérifier les champs du formulaire." };
  }

  const { email, password } = parsed.data;
  const locale = await getLocale();

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: `/${locale}/dashboard`,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "E-mail ou mot de passe incorrect." };
    }
    throw error;
  }
}

const DEFAULT_MOROCCAN_TAX_RATES = [
  { name: "TVA 20%", rate: "20.00", isDefault: true, isExempt: false },
  { name: "TVA 14%", rate: "14.00", isDefault: false, isExempt: false },
  { name: "TVA 10%", rate: "10.00", isDefault: false, isExempt: false },
  { name: "TVA 7%", rate: "7.00", isDefault: false, isExempt: false },
  { name: "Exonéré", rate: "0.00", isDefault: false, isExempt: true },
] as const;

export type RegisterState = { error?: string } | undefined;

export async function registerOrganization(
  _prevState: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const parsed = registerSchema.safeParse({
    organizationName: formData.get("organizationName"),
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "Veuillez vérifier les champs du formulaire." };
  }

  const { organizationName, name, email, password } = parsed.data;

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return { error: "Un compte existe déjà avec cette adresse e-mail." };
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const slug = await generateUniqueSlug(organizationName);

  await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: { email, name, passwordHash },
    });

    const organization = await tx.organization.create({
      data: { name: organizationName, slug },
    });

    await tx.membership.create({
      data: { userId: user.id, organizationId: organization.id, role: "OWNER" },
    });

    await tx.invoiceCounter.create({ data: { organizationId: organization.id } });
    await tx.estimateCounter.create({ data: { organizationId: organization.id } });

    await tx.taxRate.createMany({
      data: DEFAULT_MOROCCAN_TAX_RATES.map((rate) => ({
        organizationId: organization.id,
        name: rate.name,
        rate: rate.rate,
        isDefault: rate.isDefault,
        isExempt: rate.isExempt,
      })),
    });

    await tx.auditLog.create({
      data: {
        organizationId: organization.id,
        actorUserId: user.id,
        actorType: "STAFF",
        action: "organization.create",
        entityType: "Organization",
        entityId: organization.id,
      },
    });
  });

  const locale = await getLocale();

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: `/${locale}/dashboard`,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        error:
          "Compte créé, mais la connexion automatique a échoué. Veuillez vous connecter.",
      };
    }
    throw error;
  }
}

async function generateUniqueSlug(name: string): Promise<string> {
  const base = slugify(name) || "organisation";
  let candidate = base;
  let suffix = 1;

  while (await prisma.organization.findUnique({ where: { slug: candidate } })) {
    suffix += 1;
    candidate = `${base}-${suffix}`;
  }

  return candidate;
}
