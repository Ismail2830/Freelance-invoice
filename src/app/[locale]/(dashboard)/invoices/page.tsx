import { getTranslations } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import { listInvoices } from "@/server/repositories/invoice.repository";
import { InvoicesTable, type InvoiceRow } from "@/components/invoices/invoices-table";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { Plus } from "lucide-react";

export default async function InvoicesPage() {
  const ctx = await getCurrentOrgContext();
  const t = await getTranslations("invoices");

  const invoices = await listInvoices(ctx.organizationId);
  const rows: InvoiceRow[] = invoices.map((invoice) => ({
    id: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    clientName: invoice.client.displayName,
    issueDate: invoice.issueDate.toISOString().slice(0, 10),
    total: invoice.total.toString(),
    currency: invoice.currency,
    status: invoice.status,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <Button asChild size="sm">
          <Link href="/invoices/new">
            <Plus className="size-4" />
            {t("newInvoice")}
          </Link>
        </Button>
      </div>
      <InvoicesTable invoices={rows} />
    </div>
  );
}
