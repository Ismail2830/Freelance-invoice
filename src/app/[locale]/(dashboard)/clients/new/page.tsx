import { getTranslations } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import { listTaxRates } from "@/server/repositories/tax-rate.repository";
import { ClientForm } from "@/components/clients/client-form";

export default async function NewClientPage() {
  const ctx = await getCurrentOrgContext();
  const t = await getTranslations("clients");
  const taxRates = await listTaxRates(ctx.organizationId);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">{t("newClient")}</h1>
      <ClientForm
        taxRates={taxRates
          .filter((r) => r.isActive)
          .map((r) => ({ id: r.id, name: r.name }))}
      />
    </div>
  );
}
