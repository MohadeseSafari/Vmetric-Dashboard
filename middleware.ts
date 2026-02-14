import { NextResponse, type NextRequest } from "next/server";

const LANG_COOKIE_NAME = "lang";
const DEFAULT_LANG = "en" as const;
const SUPPORTED_LANGS = ["en", "fa"] as const;
const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;
const LOCALE_PREFIX_PATTERN = /^\/(en|fa)(?=\/|$)/;

type Lang = (typeof SUPPORTED_LANGS)[number];

function hasAuthToken(request: NextRequest): boolean {
  const token = request.cookies.get("token")?.value ?? request.cookies.get("accessToken")?.value;
  return Boolean(token && token.trim().length > 0);
}

function resolveLang(value?: string): Lang {
  const normalized = value?.trim().toLowerCase();

  if (!normalized) {
    return DEFAULT_LANG;
  }

  return (SUPPORTED_LANGS as readonly string[]).includes(normalized)
    ? (normalized as Lang)
    : DEFAULT_LANG;
}

function withLangCookie(request: NextRequest, response: NextResponse, lang: Lang): NextResponse {
  const currentCookieLang = resolveLang(request.cookies.get(LANG_COOKIE_NAME)?.value);
  if (request.cookies.has(LANG_COOKIE_NAME) && currentCookieLang === lang) {
    return response;
  }

  response.cookies.set({
    name: LANG_COOKIE_NAME,
    value: lang,
    path: "/",
    sameSite: "lax",
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    maxAge: ONE_YEAR_IN_SECONDS,
  });

  return response;
}

function withPathname(request: NextRequest, pathname: string): URL {
  const nextUrl = request.nextUrl.clone();
  nextUrl.pathname = pathname;
  return nextUrl;
}

function redirect(request: NextRequest, pathname: string): NextResponse {
  return NextResponse.redirect(withPathname(request, pathname));
}

function rewrite(request: NextRequest, pathname: string): NextResponse {
  return NextResponse.rewrite(withPathname(request, pathname));
}

function stripLocalePrefix(pathname: string): string {
  const strippedPath = pathname.replace(LOCALE_PREFIX_PATTERN, "");
  return strippedPath.length > 0 ? strippedPath : "/";
}

function withLocale(pathname: string, lang: Lang): string {
  if (lang === DEFAULT_LANG) {
    return pathname;
  }

  return pathname === "/" ? `/${lang}` : `/${lang}${pathname}`;
}

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAuthenticated = hasAuthToken(request);
  const cookieLang = resolveLang(request.cookies.get(LANG_COOKIE_NAME)?.value);
  const pathLocaleMatch = pathname.match(LOCALE_PREFIX_PATTERN);
  const pathLocale = pathLocaleMatch?.[1] as Lang | undefined;
  const localizedPathname = pathLocale ? stripLocalePrefix(pathname) : pathname;
  const activeLang = pathLocale ?? cookieLang;

  // Keep the default locale hidden in URLs.
  if (pathLocale === DEFAULT_LANG) {
    const response = redirect(request, localizedPathname);
    return withLangCookie(request, response, DEFAULT_LANG);
  }

  if (localizedPathname === "/") {
    const targetPath = isAuthenticated ? "/dashboard/users" : "/login";
    const response = redirect(request, withLocale(targetPath, activeLang));
    return withLangCookie(request, response, activeLang);
  }

  if (localizedPathname === "/dashboard") {
    const targetPath = isAuthenticated ? "/dashboard/users" : "/login";
    const response = redirect(request, withLocale(targetPath, activeLang));
    return withLangCookie(request, response, activeLang);
  }

  if (localizedPathname.startsWith("/dashboard/") && !isAuthenticated) {
    const response = redirect(request, withLocale("/login", activeLang));
    return withLangCookie(request, response, activeLang);
  }

  if (localizedPathname === "/login" || localizedPathname.startsWith("/dashboard/")) {
    if (activeLang !== DEFAULT_LANG && !pathLocale) {
      const response = redirect(request, withLocale(localizedPathname, activeLang));
      return withLangCookie(request, response, activeLang);
    }

    if (activeLang === DEFAULT_LANG && !pathLocale) {
      const response = rewrite(request, `/${DEFAULT_LANG}${localizedPathname}`);
      return withLangCookie(request, response, DEFAULT_LANG);
    }

    return withLangCookie(request, NextResponse.next(), activeLang);
  }

  return withLangCookie(request, NextResponse.next(), activeLang);
}

export const config = {
  matcher: ["/((?!api|_next|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)"],
};
