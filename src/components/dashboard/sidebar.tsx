"use client";

import { useTranslations } from "next-intl";
import {
  LayoutDashboard,
  Users,
  FileText,
  FileClock,
  Repeat,
  Receipt,
  BarChart3,
  Settings,
} from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", key: "dashboard", icon: LayoutDashboard },
  { href: "/clients", key: "clients", icon: Users },
  { href: "/invoices", key: "invoices", icon: FileText },
  { href: "/recurring-invoices", key: "recurringInvoices", icon: Repeat },
  { href: "/estimates", key: "estimates", icon: FileClock },
  { href: "/expenses", key: "expenses", icon: Receipt },
  { href: "/reports", key: "reports", icon: BarChart3 },
  { href: "/settings/organization", key: "settings", icon: Settings },
] as const;

export function Sidebar() {
  const t = useTranslations("common.nav");
  const pathname = usePathname();

  return (
    <nav className="flex h-full w-56 shrink-0 flex-col gap-1 border-e bg-background p-3">
      <span className="mb-2 px-2 text-lg font-semibold">ISM Invoice</span>
      {NAV_ITEMS.map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2 rounded-md px-2 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-secondary text-secondary-foreground"
                : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
            )}
          >
            <Icon className="size-4" />
            {t(item.key)}
          </Link>
        );
      })}
    </nav>
  );
}
