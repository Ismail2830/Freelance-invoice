import createMiddleware from "next-intl/middleware";
import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { routing } from "@/i18n/routing";
import { auth } from "@/server/auth/auth";

const intlMiddleware = createMiddleware(routing);

const PROTECTED_SEGMENTS = ["/dashboard", "/settings"];
const LOCALE_PREFIX = new RegExp(`^/(${routing.locales.join("|")})(?=/|$)`);

export default auth(async (req) => {
  const { pathname } = req.nextUrl;
  const localeMatch = pathname.match(LOCALE_PREFIX);
  const pathWithoutLocale = localeMatch
    ? pathname.slice(localeMatch[0].length) || "/"
    : pathname;
  const locale = localeMatch?.[1] ?? routing.defaultLocale;

  const isProtected = PROTECTED_SEGMENTS.some((segment) =>
    pathWithoutLocale.startsWith(segment),
  );

  if (isProtected && !req.auth) {
    return NextResponse.redirect(new URL(`/${locale}/login`, req.url));
  }

  const isPortalProtected =
    pathWithoutLocale.startsWith("/portal") &&
    pathWithoutLocale !== "/portal/login";

  if (isPortalProtected) {
    const portalToken = await getToken({
      req,
      secret: process.env.PORTAL_AUTH_SECRET,
      cookieName: "portal-session-token",
    });
    if (!portalToken) {
      return NextResponse.redirect(new URL(`/${locale}/portal/login`, req.url));
    }
  }

  return intlMiddleware(req);
});

export const config = {
  // Match all paths except Next.js internals, API routes, and static files.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
