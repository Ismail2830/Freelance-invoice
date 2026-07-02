import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import {
  getRecurringProfileById,
  getRecurringProfileFormOptions,
} from "@/server/repositories/recurring-invoice.repository";
import { RecurringInvoiceForm } from "@/components/recurring-invoices/recurring-invoice-form";
import { RecurringProfileActions } from "@/components/recurring-invoices/recurring-profile-actions";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";

export default async function RecurringProfileDetailPage({
  params,
}: {
  params: Promise<{ profileId: string }>;
}) {
  const { profileId } = await params;
  const ctx = await getCurrentOrgContext();
  const t = await getTranslations("recurringInvoices");
  const tInvoices = await getTranslations("invoices");

  const profile = await getRecurringProfileById(ctx.organizationId, profileId);
  if (!profile) notFound();

  const { clients, items, taxRates } = await getRecurringProfileFormOptions(
    ctx.organizationId,
  );

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{profile.name}</h1>
          <Badge className="mt-2">{t(`status.${profile.status}`)}</Badge>
        </div>
        <RecurringProfileActions
          profileId={profile.id}
          status={profile.status}
          canDelete={!profile.lastGeneratedAt}
        />
      </div>

      <RecurringInvoiceForm
        profile={{
          id: profile.id,
          name: profile.name,
          clientId: profile.clientId,
          currency: profile.currency,
          frequency: profile.frequency,
          startDate: profile.startDate.toISOString().slice(0, 10),
          endDate: profile.endDate
            ? profile.endDate.toISOString().slice(0, 10)
            : "",
          dueInDays: profile.dueInDays.toString(),
          autoFinalize: profile.autoFinalize,
          notes: profile.notes ?? "",
          termsAndConditions: profile.termsAndConditions ?? "",
          lines: profile.lines.map((line) => ({
            key: line.id,
            itemId: line.itemId ?? "",
            description: line.description,
            quantity: line.quantity.toString(),
            unitPrice: line.unitPrice.toString(),
            taxRateId: line.taxRateId ?? "",
          })),
        }}
        clients={clients}
        items={items}
        taxRates={taxRates}
      />

      {profile.generatedInvoices.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-muted-foreground">
            {t("detail.generatedInvoices")}
          </h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("table.name")}</TableHead>
                <TableHead>{t("detail.generatedIssueDate")}</TableHead>
                <TableHead className="text-end">{t("table.total")}</TableHead>
                <TableHead>{t("table.status")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {profile.generatedInvoices.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell>
                    <Link
                      href={`/invoices/${invoice.id}`}
                      className="font-medium underline-offset-4 hover:underline"
                    >
                      {invoice.invoiceNumber ?? `(${tInvoices("draftNumber")})`}
                    </Link>
                  </TableCell>
                  <TableCell>
                    {invoice.issueDate.toISOString().slice(0, 10)}
                  </TableCell>
                  <TableCell className="text-end tabular-nums">
                    {invoice.total.toString()} {profile.currency}
                  </TableCell>
                  <TableCell>
                    <Badge>{tInvoices(`status.${invoice.status}`)}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
