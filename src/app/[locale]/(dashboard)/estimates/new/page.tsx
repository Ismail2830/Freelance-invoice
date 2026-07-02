import { getTranslations } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import { getEstimateFormOptions } from "@/server/repositories/estimate.repository";
import { EstimateForm } from "@/components/estimates/estimate-form";

export default async function NewEstimatePage() {
  const ctx = await getCurrentOrgContext();
  const t = await getTranslations("estimates");
  const { clients, items, taxRates } = await getEstimateFormOptions(
    ctx.organizationId,
  );

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">{t("newEstimate")}</h1>
      <EstimateForm clients={clients} items={items} taxRates={taxRates} />
    </div>
  );
}
