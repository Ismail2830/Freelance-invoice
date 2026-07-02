"use client";

import { useTranslations } from "next-intl";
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
import type { RecurringProfileStatus } from "@/generated/prisma/enums";

const STATUS_VARIANT: Record<
  RecurringProfileStatus,
  "secondary" | "outline" | "default" | "destructive"
> = {
  ACTIVE: "default",
  PAUSED: "secondary",
  ENDED: "outline",
};

export type RecurringProfileRow = {
  id: string;
  name: string;
  clientName: string;
  frequency: string;
  nextRunDate: string | null;
  total: string;
  currency: string;
  status: RecurringProfileStatus;
};

export function RecurringInvoicesTable({
  profiles,
}: {
  profiles: RecurringProfileRow[];
}) {
  const t = useTranslations("recurringInvoices");

  if (profiles.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("empty")}</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("table.name")}</TableHead>
          <TableHead>{t("table.client")}</TableHead>
          <TableHead>{t("table.frequency")}</TableHead>
          <TableHead>{t("table.nextRunDate")}</TableHead>
          <TableHead className="text-end">{t("table.total")}</TableHead>
          <TableHead>{t("table.status")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {profiles.map((profile) => (
          <TableRow key={profile.id}>
            <TableCell>
              <Link
                href={`/recurring-invoices/${profile.id}`}
                className="font-medium underline-offset-4 hover:underline"
              >
                {profile.name}
              </Link>
            </TableCell>
            <TableCell>{profile.clientName}</TableCell>
            <TableCell>{t(`form.frequency_.${profile.frequency}`)}</TableCell>
            <TableCell>
              {profile.status === "ENDED" ? "—" : profile.nextRunDate}
            </TableCell>
            <TableCell className="text-end tabular-nums">
              {profile.total} {profile.currency}
            </TableCell>
            <TableCell>
              <Badge variant={STATUS_VARIANT[profile.status]}>
                {t(`status.${profile.status}`)}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
