"use client";

import { useTranslations } from "next-intl";
import { LogOut } from "lucide-react";
import { portalLogout } from "@/actions/portal-auth";
import { Button } from "@/components/ui/button";

export function PortalLogoutButton() {
  const t = useTranslations("common.actions");

  return (
    <Button variant="ghost" size="sm" onClick={() => portalLogout()}>
      <LogOut className="size-4" />
      {t("signOut")}
    </Button>
  );
}
