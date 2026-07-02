import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getCurrentOrgContext } from "@/server/context/org-context";
import { getClientById } from "@/server/repositories/client.repository";
import { listTaxRates } from "@/server/repositories/tax-rate.repository";
import { getPortalAccessForClient } from "@/server/repositories/client-portal.repository";
import { ClientForm } from "@/components/clients/client-form";
import { InvitePortalButton } from "@/components/clients/invite-portal-button";

export default async function EditClientPage({
  params,
}: {
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = await params;
  const ctx = await getCurrentOrgContext();
  const t = await getTranslations("clients");
  const tPortal = await getTranslations("clients.portal");

  const [client, taxRates, portalAccess] = await Promise.all([
    getClientById(ctx.organizationId, clientId),
    listTaxRates(ctx.organizationId),
    getPortalAccessForClient(ctx.organizationId, clientId),
  ]);

  if (!client) notFound();

  const { defaultTaxRate: _defaultTaxRate, ...plainClient } = client;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t("editClient")}</h1>
        <div className="flex flex-col items-end gap-1">
          {portalAccess && (
            <span className="text-sm text-muted-foreground">
              {tPortal("accessGranted", { email: portalAccess.clientPortalUser.email })}
            </span>
          )}
          <InvitePortalButton clientId={client.id} alreadyInvited={Boolean(portalAccess)} />
        </div>
      </div>
      <ClientForm
        client={plainClient}
        taxRates={taxRates
          .filter((r) => r.isActive)
          .map((r) => ({ id: r.id, name: r.name }))}
      />
    </div>
  );
}
