import { getTranslations } from "next-intl/server";
import { Check } from "lucide-react";

/**
 * A hand-crafted, non-interactive mock of an invoice — used as the hero
 * visual on the marketing landing page. Purely decorative, driven by i18n
 * strings so it reads correctly in both French and Arabic (RTL).
 */
export async function InvoicePreview() {
  const t = await getTranslations("landing.preview");

  return (
    <div className="relative">
      <div className="absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-br from-foreground/[0.06] to-transparent blur-2xl" />
      <div className="w-full max-w-sm rounded-2xl border bg-card p-6 shadow-xl shadow-foreground/5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-muted-foreground">{t("invoice")}</p>
            <p className="text-lg font-semibold">{t("number")}</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
            <Check className="size-3" />
            {t("status")}
          </span>
        </div>

        <div className="mt-5">
          <p className="text-xs text-muted-foreground">{t("billedTo")}</p>
          <p className="text-sm font-medium">{t("client")}</p>
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t pt-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{t("item1")}</span>
            <span className="tabular-nums">1 000,00</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{t("item2")}</span>
            <span className="tabular-nums">500,00</span>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2 border-t pt-4 text-sm">
          <div className="flex items-center justify-between text-muted-foreground">
            <span>{t("subtotal")}</span>
            <span className="tabular-nums">1 500,00 MAD</span>
          </div>
          <div className="flex items-center justify-between text-muted-foreground">
            <span>{t("tax")}</span>
            <span className="tabular-nums">300,00 MAD</span>
          </div>
          <div className="flex items-center justify-between font-semibold">
            <span>{t("total")}</span>
            <span className="tabular-nums">1 800,00 MAD</span>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between rounded-xl bg-emerald-50 p-3 dark:bg-emerald-500/10">
          <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
            {t("paid")}
          </span>
          <span className="text-sm font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
            1 800,00 MAD
          </span>
        </div>
      </div>
    </div>
  );
}
