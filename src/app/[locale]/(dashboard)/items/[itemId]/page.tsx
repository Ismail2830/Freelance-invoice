import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import { getItemById } from "@/server/repositories/item.repository";
import { listTaxRates } from "@/server/repositories/tax-rate.repository";
import { ItemForm } from "@/components/items/item-form";

export default async function EditItemPage({
  params,
}: {
  params: Promise<{ itemId: string }>;
}) {
  const { itemId } = await params;
  const ctx = await getCurrentOrgContext();
  const t = await getTranslations("items");

  const [item, taxRates] = await Promise.all([
    getItemById(ctx.organizationId, itemId),
    listTaxRates(ctx.organizationId),
  ]);

  if (!item) notFound();

  const { defaultTaxRate: _defaultTaxRate, ...plainItem } = item;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">{t("editItem")}</h1>
      <ItemForm
        item={{ ...plainItem, unitPrice: item.unitPrice.toString() }}
        taxRates={taxRates
          .filter((r) => r.isActive)
          .map((r) => ({ id: r.id, name: r.name }))}
      />
    </div>
  );
}
