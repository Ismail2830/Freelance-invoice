"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { toggleClientActive } from "@/actions/clients";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { ClientModel } from "@/generated/prisma/models";

export function ClientsTable({ clients }: { clients: ClientModel[] }) {
  const t = useTranslations("clients");
  const [isPending, startTransition] = useTransition();

  if (clients.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("empty")}</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("table.name")}</TableHead>
          <TableHead>{t("table.email")}</TableHead>
          <TableHead>{t("table.city")}</TableHead>
          <TableHead>{t("table.status")}</TableHead>
          <TableHead className="text-end">{t("table.actions")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {clients.map((client) => (
          <TableRow key={client.id}>
            <TableCell>
              <Link
                href={`/clients/${client.id}`}
                className="font-medium underline-offset-4 hover:underline"
              >
                {client.displayName}
              </Link>
            </TableCell>
            <TableCell>{client.email ?? "—"}</TableCell>
            <TableCell>{client.city ?? "—"}</TableCell>
            <TableCell>
              <Badge variant={client.isActive ? "secondary" : "outline"}>
                {t(client.isActive ? "status.active" : "status.inactive")}
              </Badge>
            </TableCell>
            <TableCell className="text-end">
              <div className="flex justify-end gap-2">
                <Button variant="ghost" size="sm" asChild>
                  <Link href={`/clients/${client.id}`}>{t("actions.edit")}</Link>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={isPending}
                  onClick={() =>
                    startTransition(() =>
                      toggleClientActive(client.id, !client.isActive),
                    )
                  }
                >
                  {t(client.isActive ? "actions.deactivate" : "actions.activate")}
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
