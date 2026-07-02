import { getTranslations } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import { getInvoiceFormOptions } from "@/server/repositories/invoice.repository";
import { InvoiceForm } from "@/components/invoices/invoice-form";

export default async function NewInvoicePage() {
  const ctx = await getCurrentOrgContext();
  const t = await getTranslations("invoices");
  const { clients, items, taxRates } = await getInvoiceFormOptions(
    ctx.organizationId,
  );

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">{t("newInvoice")}</h1>
      <InvoiceForm clients={clients} items={items} taxRates={taxRates} />
    </div>
  );
}
