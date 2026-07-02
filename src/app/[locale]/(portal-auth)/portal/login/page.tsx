import { getTranslations } from "next-intl/server";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PortalLoginForm } from "@/components/portal/portal-login-form";

export default async function PortalLoginPage() {
  const t = await getTranslations("portal.login");

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("subtitle")}</CardDescription>
      </CardHeader>
      <CardContent>
        <PortalLoginForm />
      </CardContent>
    </Card>
  );
}
