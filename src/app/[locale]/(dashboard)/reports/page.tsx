import { getTranslations, getLocale } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import {
  getRevenueByYear,
  getTaxReport,
  getClientAgingReport,
  getExpensesByCategory,
} from "@/server/repositories/reports.repository";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { RevenueReportChart } from "@/components/reports/revenue-report-chart";
import { Link } from "@/i18n/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  const { year: yearParam } = await searchParams;
  const ctx = await getCurrentOrgContext();
  const locale = await getLocale();
  const t = await getTranslations("reports");

  const year = yearParam ? parseInt(yearParam, 10) : new Date().getFullYear();

  const [revenue, taxReport, aging, expenses] = await Promise.all([
    getRevenueByYear(ctx.organizationId, year, locale),
    getTaxReport(ctx.organizationId, year),
    getClientAgingReport(ctx.organizationId),
    getExpensesByCategory(ctx.organizationId, year),
  ]);

  const totalExpenses = expenses.reduce((sum, e) => sum + e.total, 0);
  const totalTax = taxReport.reduce((sum, r) => sum + r.tax, 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" asChild>
            <Link href={`/reports?year=${year - 1}`}>
              <ChevronLeft className="size-4" />
            </Link>
          </Button>
          <span className="w-16 text-center font-medium tabular-nums">{year}</span>
          <Button variant="outline" size="icon" asChild>
            <Link href={`/reports?year=${year + 1}`}>
              <ChevronRight className="size-4" />
            </Link>
          </Button>
        </div>
      </div>

      <Tabs defaultValue="revenue">
        <TabsList>
          <TabsTrigger value="revenue">{t("tabs.revenue")}</TabsTrigger>
          <TabsTrigger value="tax">{t("tabs.tax")}</TabsTrigger>
          <TabsTrigger value="aging">{t("tabs.aging")}</TabsTrigger>
          <TabsTrigger value="expenses">{t("tabs.expenses")}</TabsTrigger>
        </TabsList>

        <TabsContent value="revenue" className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-muted-foreground">
                  {t("revenue.totalInvoiced")}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-2xl font-semibold tabular-nums">
                {revenue.totalInvoiced} MAD
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-muted-foreground">
                  {t("revenue.totalCollected")}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-2xl font-semibold tabular-nums">
                {revenue.totalCollected} MAD
              </CardContent>
            </Card>
          </div>
          <Card>
            <CardContent className="pt-6">
              <RevenueReportChart data={revenue.months} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tax" className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("tax.title")}</CardTitle>
            </CardHeader>
            <CardContent>
              {taxReport.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t("empty")}</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("tax.rate")}</TableHead>
                      <TableHead className="text-end">{t("tax.base")}</TableHead>
                      <TableHead className="text-end">{t("tax.collected")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {taxReport.map((row) => (
                      <TableRow key={row.label}>
                        <TableCell>{row.label}</TableCell>
                        <TableCell className="text-end tabular-nums">
                          {row.base.toFixed(2)} MAD
                        </TableCell>
                        <TableCell className="text-end tabular-nums">
                          {row.tax.toFixed(2)} MAD
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableCell className="font-semibold">{t("tax.total")}</TableCell>
                      <TableCell />
                      <TableCell className="text-end font-semibold tabular-nums">
                        {totalTax.toFixed(2)} MAD
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="aging" className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("aging.title")}</CardTitle>
            </CardHeader>
            <CardContent>
              {aging.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t("empty")}</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("aging.client")}</TableHead>
                      <TableHead className="text-end">{t("aging.current")}</TableHead>
                      <TableHead className="text-end">{t("aging.d30")}</TableHead>
                      <TableHead className="text-end">{t("aging.d60")}</TableHead>
                      <TableHead className="text-end">{t("aging.d90")}</TableHead>
                      <TableHead className="text-end">{t("aging.total")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {aging.map((row) => (
                      <TableRow key={row.clientName}>
                        <TableCell>{row.clientName}</TableCell>
                        <TableCell className="text-end tabular-nums">
                          {row.current.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-end tabular-nums">
                          {row.d30.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-end tabular-nums">
                          {row.d60.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-end tabular-nums text-destructive">
                          {row.d90.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-end font-semibold tabular-nums">
                          {row.total.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expenses" className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("expenses.title")}</CardTitle>
            </CardHeader>
            <CardContent>
              {expenses.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t("empty")}</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("expenses.category")}</TableHead>
                      <TableHead className="text-end">{t("expenses.total")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {expenses.map((row) => (
                      <TableRow key={row.label}>
                        <TableCell>{row.label}</TableCell>
                        <TableCell className="text-end tabular-nums">
                          {row.total.toFixed(2)} MAD
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableCell className="font-semibold">{t("tax.total")}</TableCell>
                      <TableCell className="text-end font-semibold tabular-nums">
                        {totalExpenses.toFixed(2)} MAD
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
