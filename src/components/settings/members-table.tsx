"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { removeMember } from "@/actions/organization";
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
import type { OrgRole } from "@/generated/prisma/enums";

export type MemberRow = {
  membershipId: string;
  name: string | null;
  email: string;
  role: OrgRole;
};

export function MembersTable({ members }: { members: MemberRow[] }) {
  const t = useTranslations("settings.members");
  const [isPending, startTransition] = useTransition();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("table.name")}</TableHead>
          <TableHead>{t("table.email")}</TableHead>
          <TableHead>{t("table.role")}</TableHead>
          <TableHead className="text-end">{t("table.actions")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {members.map((member) => (
          <TableRow key={member.membershipId}>
            <TableCell>{member.name ?? "—"}</TableCell>
            <TableCell>{member.email}</TableCell>
            <TableCell>
              <Badge variant="secondary">{t(`role.${member.role}`)}</Badge>
            </TableCell>
            <TableCell className="text-end">
              {member.role !== "OWNER" && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={isPending}
                  onClick={() =>
                    startTransition(() => removeMember(member.membershipId))
                  }
                >
                  {t("remove")}
                </Button>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
