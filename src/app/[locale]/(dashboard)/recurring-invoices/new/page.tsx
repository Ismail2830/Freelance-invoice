import { getTranslations } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import { getRecurringProfileFormOptions } from "@/server/repositories/recurring-invoice.repository";
import { RecurringInvoiceForm } from "@/components/recurring-invoices/recurring-invoice-form";

export default async function NewRecurringInvoicePage() {
  const ctx = await getCurrentOrgContext();
  const t = await getTranslations("recurringInvoices");
  const { clients, items, taxRates } = await getRecurringProfileFormOptions(
    ctx.organizationId,
  );

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">{t("newProfile")}</h1>
      <RecurringInvoiceForm clients={clients} items={items} taxRates={taxRates} />
    </div>
  );
}
