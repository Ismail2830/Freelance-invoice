import { getTranslations } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import { listClients } from "@/server/repositories/client.repository";
import { ClientsTable } from "@/components/clients/clients-table";
import { SearchInput } from "@/components/search-input";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { Plus } from "lucide-react";

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const ctx = await getCurrentOrgContext();
  const t = await getTranslations("clients");

  const clients = await listClients(ctx.organizationId, q);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <Button asChild size="sm">
          <Link href="/clients/new">
            <Plus className="size-4" />
            {t("newClient")}
          </Link>
        </Button>
      </div>
      <SearchInput placeholder={t("searchPlaceholder")} />
      <ClientsTable clients={clients} />
    </div>
  );
}
