import { getCurrentPortalContext } from "@/server/context/portal-context";
import { getTranslations } from "next-intl/server";
import { PortalLogoutButton } from "@/components/portal/portal-logout-button";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { Link } from "@/i18n/navigation";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getCurrentPortalContext();
  const t = await getTranslations("portal.nav");

  const organizationNames = [
    ...new Set(ctx.accessGrants.map((grant) => grant.organizationName)),
  ];

  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex h-14 items-center justify-between border-b px-4">
        <Link href="/portal" className="font-semibold">
          {organizationNames.join(", ") || t("title")}
        </Link>
        <div className="flex items-center gap-3">
          <LocaleSwitcher />
          <PortalLogoutButton />
        </div>
      </header>
      <main className="flex-1 overflow-y-auto p-6">{children}</main>
    </div>
  );
}
