import { getTranslations } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import { listTaxRates } from "@/server/repositories/tax-rate.repository";
import { ItemForm } from "@/components/items/item-form";

export default async function NewItemPage() {
  const ctx = await getCurrentOrgContext();
  const t = await getTranslations("items");
  const taxRates = await listTaxRates(ctx.organizationId);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">{t("newItem")}</h1>
      <ItemForm
        taxRates={taxRates
          .filter((r) => r.isActive)
          .map((r) => ({ id: r.id, name: r.name }))}
      />
    </div>
  );
}
