import { getTranslations } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import { listItems } from "@/server/repositories/item.repository";
import { ItemsTable, type ItemRow } from "@/components/items/items-table";
import { SearchInput } from "@/components/search-input";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { Plus } from "lucide-react";

export default async function ItemsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const ctx = await getCurrentOrgContext();
  const t = await getTranslations("items");

  const items = await listItems(ctx.organizationId, q);
  const rows: ItemRow[] = items.map((item) => ({
    id: item.id,
    name: item.name,
    sku: item.sku,
    unitPrice: item.unitPrice.toString(),
    currency: item.currency,
    taxRateLabel: item.defaultTaxRate?.name ?? null,
    isActive: item.isActive,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <Button asChild size="sm">
          <Link href="/items/new">
            <Plus className="size-4" />
            {t("newItem")}
          </Link>
        </Button>
      </div>
      <SearchInput placeholder={t("searchPlaceholder")} />
      <ItemsTable items={rows} />
    </div>
  );
}
