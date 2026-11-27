import { NextResponse, type NextRequest } from "next/server";

import { locales } from "@/i18n/locales";

const probe = /(\.\.|\/\.env|\/\.git|\/wp-admin|\/wp-login|\/xmlrpc|\/phpmyadmin|\/cgi-bin|\/server-status|\/actuator|\.(php|asp|aspx|jsp|cgi|bak|sql|zip)$)/i;

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (probe.test(pathname)) {
    return new NextResponse(null, {
      status: 404,
      headers: { "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" },
    });
  }
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/cv") ||
    pathname.startsWith("/uploads") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }
  const hasLocale = locales.some((locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`));
  if (hasLocale) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? "/en" : `/en${pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
