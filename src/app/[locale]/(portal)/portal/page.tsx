import { getTranslations } from "next-intl/server";
import { getCurrentPortalContext } from "@/server/context/portal-context";
import {
  listPortalInvoices,
  listPortalEstimates,
} from "@/server/repositories/portal.repository";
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

export default async function PortalDashboardPage() {
  const ctx = await getCurrentPortalContext();
  const t = await getTranslations("portal.dashboard");
  const tInvoices = await getTranslations("invoices");
  const tEstimates = await getTranslations("estimates");

  const [invoices, estimates] = await Promise.all([
    listPortalInvoices(ctx.accessGrants),
    listPortalEstimates(ctx.accessGrants),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-muted-foreground">
          {t("invoicesSection")}
        </h2>
        {invoices.length === 0 ? (
          <p className="text-sm text-muted-foreground">{tInvoices("empty")}</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{tInvoices("table.number")}</TableHead>
                <TableHead>{tInvoices("table.issueDate")}</TableHead>
                <TableHead className="text-end">{tInvoices("table.total")}</TableHead>
                <TableHead>{tInvoices("table.status")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell>
                    <Link
                      href={`/portal/invoices/${invoice.id}`}
                      className="font-medium underline-offset-4 hover:underline"
                    >
                      {invoice.invoiceNumber}
                    </Link>
                  </TableCell>
                  <TableCell>{invoice.issueDate.toISOString().slice(0, 10)}</TableCell>
                  <TableCell className="text-end tabular-nums">
                    {invoice.total.toString()} {invoice.currency}
                  </TableCell>
                  <TableCell>
                    <Badge>{tInvoices(`status.${invoice.status}`)}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-muted-foreground">
          {t("estimatesSection")}
        </h2>
        {estimates.length === 0 ? (
          <p className="text-sm text-muted-foreground">{tEstimates("empty")}</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{tEstimates("table.number")}</TableHead>
                <TableHead>{tEstimates("table.issueDate")}</TableHead>
                <TableHead className="text-end">{tEstimates("table.total")}</TableHead>
                <TableHead>{tEstimates("table.status")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {estimates.map((estimate) => (
                <TableRow key={estimate.id}>
                  <TableCell>
                    <Link
                      href={`/portal/estimates/${estimate.id}`}
                      className="font-medium underline-offset-4 hover:underline"
                    >
                      {estimate.estimateNumber}
                    </Link>
                  </TableCell>
                  <TableCell>{estimate.issueDate.toISOString().slice(0, 10)}</TableCell>
                  <TableCell className="text-end tabular-nums">
                    {estimate.total.toString()} {estimate.currency}
                  </TableCell>
                  <TableCell>
                    <Badge>{tEstimates(`status.${estimate.status}`)}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
