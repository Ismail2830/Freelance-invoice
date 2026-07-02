import { getTranslations } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import { listRecurringProfiles } from "@/server/repositories/recurring-invoice.repository";
import { computeLineAmounts, sumDecimals } from "@/lib/money";
import {
  RecurringInvoicesTable,
  type RecurringProfileRow,
} from "@/components/recurring-invoices/recurring-invoices-table";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { Plus } from "lucide-react";

export default async function RecurringInvoicesPage() {
  const ctx = await getCurrentOrgContext();
  const t = await getTranslations("recurringInvoices");

  const profiles = await listRecurringProfiles(ctx.organizationId);
  const rows: RecurringProfileRow[] = profiles.map((profile) => {
    const lineTotals = profile.lines.map((line) => {
      const ratePercent =
        line.taxRate && !line.taxRate.isExempt ? line.taxRate.rate.toString() : 0;
      return computeLineAmounts(
        line.quantity.toString(),
        line.unitPrice.toString(),
        ratePercent,
      ).lineTotal;
    });
    const total = sumDecimals(lineTotals);

    return {
      id: profile.id,
      name: profile.name,
      clientName: profile.client.displayName,
      frequency: profile.frequency,
      nextRunDate: profile.nextRunDate.toISOString().slice(0, 10),
      total: total.toString(),
      currency: profile.currency,
      status: profile.status,
    };
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <Button asChild size="sm">
          <Link href="/recurring-invoices/new">
            <Plus className="size-4" />
            {t("newProfile")}
          </Link>
        </Button>
      </div>
      <RecurringInvoicesTable profiles={rows} />
    </div>
  );
}
