import { getCurrentOrgContext } from "@/server/context/org-context";
import { SessionProvider } from "@/components/providers/session-provider";
import { Sidebar } from "@/components/dashboard/sidebar";
import { OrgSwitcher } from "@/components/dashboard/org-switcher";
import { UserMenu } from "@/components/dashboard/user-menu";
import { LocaleSwitcher } from "@/components/locale-switcher";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await getCurrentOrgContext();

  return (
    <SessionProvider>
      <div className="flex min-h-svh">
        <Sidebar />
        <div className="flex flex-1 flex-col">
          <header className="flex h-14 items-center justify-between border-b px-4">
            <OrgSwitcher />
            <div className="flex items-center gap-3">
              <LocaleSwitcher />
              <UserMenu />
            </div>
          </header>
          <main className="flex-1 overflow-y-auto p-6">{children}</main>
        </div>
      </div>
    </SessionProvider>
  );
}
