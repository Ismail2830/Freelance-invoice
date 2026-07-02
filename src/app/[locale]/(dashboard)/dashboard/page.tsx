import { getTranslations, getLocale } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import { auth } from "@/server/auth/auth";
import { toIntlLocale } from "@/lib/locale";
import {
  getDashboardStats,
  getMonthlyRevenue,
  getRecentInvoices,
  getUpcomingRecurring,
} from "@/server/repositories/dashboard.repository";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatCard } from "@/components/dashboard/stat-card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { Link } from "@/i18n/navigation";
import { Wallet, Clock, AlertTriangle, FileText, Repeat } from "lucide-react";
import type { InvoiceStatus } from "@/generated/prisma/enums";

const STATUS_VARIANT: Record<
  InvoiceStatus,
  "secondary" | "outline" | "default" | "destructive"
> = {
  DRAFT: "outline",
  SENT: "secondary",
  VIEWED: "secondary",
  PARTIAL: "default",
  PAID: "default",
  OVERDUE: "destructive",
  VOID: "outline",
};

function initials(name: string): string {
  return name.slice(0, 2).toUpperCase();
}

export default async function DashboardPage() {
  const ctx = await getCurrentOrgContext();
  const session = await auth();
  const locale = await getLocale();
  const t = await getTranslations("dashboard");
  const tInvoices = await getTranslations("invoices");

  const [stats, revenue, recentInvoices, upcomingRecurring] = await Promise.all([
    getDashboardStats(ctx.organizationId),
    getMonthlyRevenue(ctx.organizationId, locale),
    getRecentInvoices(ctx.organizationId),
    getUpcomingRecurring(ctx.organizationId),
  ]);

  const userName = session?.user?.name ?? session?.user?.email ?? "";
  const today = new Date().toLocaleDateString(toIntlLocale(locale), {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">{t("greeting", { name: userName })}</h1>
        <p className="text-sm capitalize text-muted-foreground">{today}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={t("stats.paidThisMonth")}
          value={`${stats.paidThisMonth} MAD`}
          icon={Wallet}
          tone="success"
        />
        <StatCard
          label={t("stats.outstanding")}
          value={`${stats.outstanding} MAD`}
          suffix={t("stats.invoiceCount", { count: stats.outstandingCount })}
          icon={Clock}
          tone="default"
        />
        <StatCard
          label={t("stats.overdue")}
          value={`${stats.overdue} MAD`}
          suffix={t("stats.invoiceCount", { count: stats.overdueCount })}
          icon={AlertTriangle}
          tone="destructive"
        />
        <StatCard
          label={t("stats.drafts")}
          value={String(stats.draftCount)}
          icon={FileText}
          tone="warning"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t("revenueChart.title")}</CardTitle>
          </CardHeader>
          <CardContent>
            <RevenueChart data={revenue} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("upcoming.title")}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {upcomingRecurring.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("upcoming.empty")}</p>
            ) : (
              upcomingRecurring.map((profile) => (
                <div key={profile.id} className="flex items-center gap-3">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary">
                    <Repeat className="size-4" />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="truncate text-sm font-medium">{profile.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {profile.client.displayName}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {profile.nextRunDate.toISOString().slice(0, 10)}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("recentInvoices.title")}</CardTitle>
        </CardHeader>
        <CardContent>
          {recentInvoices.length === 0 ? (
            <p className="text-sm text-muted-foreground">{tInvoices("empty")}</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{tInvoices("table.number")}</TableHead>
                  <TableHead>{tInvoices("table.client")}</TableHead>
                  <TableHead>{tInvoices("table.issueDate")}</TableHead>
                  <TableHead className="text-end">{tInvoices("table.total")}</TableHead>
                  <TableHead>{tInvoices("table.status")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentInvoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell>
                      <Link
                        href={`/invoices/${invoice.id}`}
                        className="font-medium underline-offset-4 hover:underline"
                      >
                        {invoice.invoiceNumber}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="size-6">
                          <AvatarFallback className="text-[10px]">
                            {initials(invoice.client.displayName)}
                          </AvatarFallback>
                        </Avatar>
                        {invoice.client.displayName}
                      </div>
                    </TableCell>
                    <TableCell>{invoice.issueDate.toISOString().slice(0, 10)}</TableCell>
                    <TableCell className="text-end tabular-nums">
                      {invoice.total.toString()} {invoice.currency}
                    </TableCell>
                    <TableCell>
                      <Badge variant={STATUS_VARIANT[invoice.status]}>
                        {tInvoices(`status.${invoice.status}`)}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
