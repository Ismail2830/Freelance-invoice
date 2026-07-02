"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "@/i18n/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ChevronsUpDown } from "lucide-react";

export function OrgSwitcher() {
  const { data: session, update } = useSession();
  const router = useRouter();

  if (!session) return null;

  const activeOrg = session.memberships.find(
    (m) => m.organizationId === session.activeOrganizationId,
  );

  if (session.memberships.length <= 1) {
    return (
      <span className="truncate px-2 text-sm font-medium">
        {activeOrg?.organizationName}
      </span>
    );
  }

  async function onSelect(organizationId: string) {
    await update({ activeOrganizationId: organizationId });
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="justify-between gap-2">
          <span className="truncate">{activeOrg?.organizationName}</span>
          <ChevronsUpDown className="size-4 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {session.memberships.map((m) => (
          <DropdownMenuItem
            key={m.organizationId}
            onSelect={() => onSelect(m.organizationId)}
          >
            {m.organizationName}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
