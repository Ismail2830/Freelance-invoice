import { getTranslations } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import { listEstimates } from "@/server/repositories/estimate.repository";
import {
  EstimatesTable,
  type EstimateRow,
} from "@/components/estimates/estimates-table";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { Plus } from "lucide-react";

export default async function EstimatesPage() {
  const ctx = await getCurrentOrgContext();
  const t = await getTranslations("estimates");

  const estimates = await listEstimates(ctx.organizationId);
  const rows: EstimateRow[] = estimates.map((estimate) => ({
    id: estimate.id,
    estimateNumber: estimate.estimateNumber,
    clientName: estimate.client.displayName,
    issueDate: estimate.issueDate.toISOString().slice(0, 10),
    total: estimate.total.toString(),
    currency: estimate.currency,
    status: estimate.status,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <Button asChild size="sm">
          <Link href="/estimates/new">
            <Plus className="size-4" />
            {t("newEstimate")}
          </Link>
        </Button>
      </div>
      <EstimatesTable estimates={rows} />
    </div>
  );
}
