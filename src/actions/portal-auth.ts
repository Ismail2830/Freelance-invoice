"use server";

import { AuthError } from "next-auth";
import { getLocale } from "next-intl/server";
import { signIn, signOut } from "@/server/auth/portal-auth";
import { loginSchema } from "@/lib/validations/auth";

export type PortalLoginState = { error?: string } | undefined;

export async function portalLoginWithCredentials(
  _prevState: PortalLoginState,
  formData: FormData,
): Promise<PortalLoginState> {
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
      redirectTo: `/${locale}/portal`,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "E-mail ou mot de passe incorrect." };
    }
    throw error;
  }
}

export async function portalLogout(): Promise<void> {
  const locale = await getLocale();
  await signOut({ redirectTo: `/${locale}/portal/login` });
}
