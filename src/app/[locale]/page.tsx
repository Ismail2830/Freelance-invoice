import { getTranslations, setRequestLocale } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { InvoicePreview } from "@/components/landing/invoice-preview";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import {
  FileText,
  FileClock,
  Repeat,
  Receipt,
  CreditCard,
  Users,
  Percent,
  ShieldCheck,
  Languages,
  Coins,
  Check,
  ArrowRight,
  Wallet,
  Clock,
  AlertTriangle,
} from "lucide-react";

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("landing");
  const tCommon = await getTranslations("common");

  const features = [
    { icon: FileText, title: t("features.invoicingTitle"), desc: t("features.invoicingDesc") },
    { icon: FileClock, title: t("features.estimatesTitle"), desc: t("features.estimatesDesc") },
    { icon: Repeat, title: t("features.recurringTitle"), desc: t("features.recurringDesc") },
    { icon: Receipt, title: t("features.expensesTitle"), desc: t("features.expensesDesc") },
    { icon: CreditCard, title: t("features.paymentsTitle"), desc: t("features.paymentsDesc") },
    { icon: Users, title: t("features.portalTitle"), desc: t("features.portalDesc") },
  ];

  const localization = [
    { icon: Percent, title: t("localization.tvaTitle"), desc: t("localization.tvaDesc") },
    { icon: ShieldCheck, title: t("localization.legalTitle"), desc: t("localization.legalDesc") },
    { icon: Languages, title: t("localization.bilingualTitle"), desc: t("localization.bilingualDesc") },
    { icon: Coins, title: t("localization.currencyTitle"), desc: t("localization.currencyDesc") },
  ];

  return (
    <div className="flex min-h-svh flex-col bg-background">
      {/* ── Header ─────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-8">
            <Link href="/" className="text-lg font-semibold">
              {tCommon("appName")}
            </Link>
            <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
              <a href="#features" className="transition-colors hover:text-foreground">
                {t("nav.features")}
              </a>
              <a href="#localization" className="transition-colors hover:text-foreground">
                {t("nav.localization")}
              </a>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <LocaleSwitcher />
            <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
              <Link href="/login">{t("nav.login")}</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/register">{t("nav.getStarted")}</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ── Hero ─────────────────────────────────────────── */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-muted/50 to-background" />
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-20 lg:grid-cols-2 lg:py-28">
            <div className="flex flex-col items-start gap-6">
              <span className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                {t("hero.badge")}
              </span>
              <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
                {t("hero.title")}
              </h1>
              <p className="max-w-xl text-lg text-muted-foreground">
                {t("hero.subtitle")}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button size="lg" asChild className="h-11 px-5 text-base">
                  <Link href="/register">
                    {t("hero.ctaPrimary")}
                    <ArrowRight className="size-4 rtl:rotate-180" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="h-11 px-5 text-base">
                  <Link href="/login">{t("hero.ctaSecondary")}</Link>
                </Button>
              </div>
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Check className="size-4 text-emerald-500" />
                {t("hero.note")}
              </p>
            </div>
            <div className="flex justify-center lg:justify-end">
              <InvoicePreview />
            </div>
          </div>
        </section>

        {/* ── Localization ─────────────────────────────────── */}
        <section id="localization" className="border-t bg-muted/30">
          <div className="mx-auto w-full max-w-6xl px-4 py-20">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-semibold tracking-tight">
                {t("localization.title")}
              </h2>
              <p className="mt-3 text-muted-foreground">
                {t("localization.subtitle")}
              </p>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {localization.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="rounded-2xl border bg-card p-6">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-secondary">
                      <Icon className="size-5" />
                    </div>
                    <h3 className="mt-4 font-semibold">{item.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── Features ─────────────────────────────────────── */}
        <section id="features" className="border-t">
          <div className="mx-auto w-full max-w-6xl px-4 py-20">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-semibold tracking-tight">
                {t("features.title")}
              </h2>
              <p className="mt-3 text-muted-foreground">{t("features.subtitle")}</p>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="group rounded-2xl border bg-card p-6 transition-shadow hover:shadow-md hover:shadow-foreground/5"
                  >
                    <div className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                      <Icon className="size-5" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold">{feature.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{feature.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── Reports ──────────────────────────────────────── */}
        <section className="border-t bg-muted/30">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-20 lg:grid-cols-2">
            <div className="flex flex-col items-start gap-5">
              <span className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
                {t("reports.badge")}
              </span>
              <h2 className="text-3xl font-semibold tracking-tight">
                {t("reports.title")}
              </h2>
              <p className="text-muted-foreground">{t("reports.subtitle")}</p>
              <ul className="flex flex-col gap-3">
                {[t("reports.point1"), t("reports.point2"), t("reports.point3")].map(
                  (point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm">
                      <Check className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                      <span>{point}</span>
                    </li>
                  ),
                )}
              </ul>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <StatPreview
                icon={<Wallet className="size-4" />}
                label={t("reports.statRevenue")}
                value="5 100 MAD"
                tone="success"
              />
              <StatPreview
                icon={<Clock className="size-4" />}
                label={t("reports.statOutstanding")}
                value="500 MAD"
                tone="default"
              />
              <StatPreview
                icon={<AlertTriangle className="size-4" />}
                label={t("reports.statOverdue")}
                value="0 MAD"
                tone="destructive"
              />
              <div className="rounded-2xl border bg-card p-5 sm:col-span-3">
                <div className="flex items-end justify-between gap-2">
                  {[40, 65, 30, 80, 55, 95].map((h, i) => (
                    <div key={i} className="flex flex-1 flex-col items-center gap-2">
                      <div className="flex h-28 w-full items-end">
                        <div
                          className="w-full rounded-t-md bg-foreground/80"
                          style={{ height: `${h}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── CTA ──────────────────────────────────────────── */}
        <section className="border-t">
          <div className="mx-auto w-full max-w-4xl px-4 py-20 text-center">
            <div className="rounded-3xl bg-primary px-6 py-14 text-primary-foreground">
              <h2 className="text-3xl font-semibold tracking-tight">
                {t("cta.title")}
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-primary-foreground/70">
                {t("cta.subtitle")}
              </p>
              <Button
                size="lg"
                variant="secondary"
                asChild
                className="mt-8 h-11 px-6 text-base"
              >
                <Link href="/register">
                  {t("cta.button")}
                  <ArrowRight className="size-4 rtl:rotate-180" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ───────────────────────────────────────── */}
      <footer className="border-t">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 md:grid-cols-4">
          <div className="sm:col-span-2 md:col-span-2">
            <span className="text-lg font-semibold">{tCommon("appName")}</span>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              {t("footer.tagline")}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium">{t("footer.product")}</p>
            <ul className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
              <li>
                <a href="#features" className="hover:text-foreground">
                  {t("footer.features")}
                </a>
              </li>
              <li>
                <a href="#localization" className="hover:text-foreground">
                  {t("nav.localization")}
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-medium">{t("footer.account")}</p>
            <ul className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
              <li>
                <Link href="/login" className="hover:text-foreground">
                  {t("footer.login")}
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-foreground">
                  {t("footer.register")}
                </Link>
              </li>
              <li>
                <Link href="/portal/login" className="hover:text-foreground">
                  {t("footer.clientPortal")}
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t">
          <div className="mx-auto w-full max-w-6xl px-4 py-6 text-sm text-muted-foreground">
            © {new Date().getFullYear()} {tCommon("appName")}. {t("footer.rights")}
          </div>
        </div>
      </footer>
    </div>
  );
}

function StatPreview({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: "default" | "success" | "destructive";
}) {
  const toneClasses: Record<string, string> = {
    default: "bg-secondary text-secondary-foreground",
    success: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
    destructive: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400",
  };

  return (
    <div className="rounded-2xl border bg-card p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className={`flex size-7 items-center justify-center rounded-full ${toneClasses[tone]}`}>
          {icon}
        </span>
      </div>
      <p className="mt-3 text-xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}
