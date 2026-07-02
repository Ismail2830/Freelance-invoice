import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "./routing";

const namespaces = [
  "common",
  "landing",
  "auth",
  "dashboard",
  "settings",
  "clients",
  "items",
  "invoices",
  "recurringInvoices",
  "estimates",
  "expenses",
  "portal",
  "reports",
] as const;

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  const messages = Object.fromEntries(
    await Promise.all(
      namespaces.map(async (namespace) => [
        namespace,
        (await import(`../../messages/${locale}/${namespace}.json`)).default,
      ]),
    ),
  );

  return { locale, messages, timeZone: "Africa/Casablanca" };
});
