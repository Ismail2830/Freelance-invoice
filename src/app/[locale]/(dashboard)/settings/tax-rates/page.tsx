import { getTranslations } from "next-intl/server";
import { requireOrgRole } from "@/server/context/org-context";
import { listTaxRates } from "@/server/repositories/tax-rate.repository";
import { TaxRatesTable, type TaxRateRow } from "@/components/settings/tax-rates-table";
import { AddTaxRateDialog } from "@/components/settings/add-tax-rate-dialog";

export default async function TaxRatesSettingsPage() {
  const ctx = await requireOrgRole("ADMIN");
  const t = await getTranslations("settings.taxRates");

  const taxRates = await listTaxRates(ctx.organizationId);
  const rows: TaxRateRow[] = taxRates.map((rate) => ({
    id: rate.id,
    name: rate.name,
    rate: rate.rate.toString(),
    isExempt: rate.isExempt,
    isDefault: rate.isDefault,
    isActive: rate.isActive,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <AddTaxRateDialog />
      </div>
      <TaxRatesTable taxRates={rows} />
    </div>
  );
}
