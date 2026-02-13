import { NextResponse, type NextRequest } from "next/server";

const LANG_COOKIE_NAME = "lang";
const DEFAULT_LANG = "en";
const SUPPORTED_LANGS = new Set(["en", "fa"]);
const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;
const LOCALE_PREFIX_PATTERN = /^\/(en|fa)(?=\/|$)/;

function hasAuthToken(request: NextRequest): boolean {
  const token = request.cookies.get("token")?.value ?? request.cookies.get("accessToken")?.value;
  return Boolean(token && token.trim().length > 0);
}

function resolveLang(value?: string): string {
  const normalized = value?.trim().toLowerCase();

  if (!normalized) {
    return DEFAULT_LANG;
  }

  return SUPPORTED_LANGS.has(normalized) ? normalized : DEFAULT_LANG;
}

function withLangCookie(request: NextRequest, response: NextResponse): NextResponse {
  if (request.cookies.has(LANG_COOKIE_NAME)) {
    return response;
  }

  response.cookies.set({
    name: LANG_COOKIE_NAME,
    value: DEFAULT_LANG,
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

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAuthenticated = hasAuthToken(request);
  const lang = resolveLang(request.cookies.get(LANG_COOKIE_NAME)?.value);

  if (LOCALE_PREFIX_PATTERN.test(pathname)) {
    const response = redirect(request, stripLocalePrefix(pathname));
    return withLangCookie(request, response);
  }

  if (pathname === "/") {
    const response = redirect(request, isAuthenticated ? "/dashboard/users" : "/login");
    return withLangCookie(request, response);
  }

  if (pathname === "/dashboard") {
    const response = redirect(request, isAuthenticated ? "/dashboard/users" : "/login");
    return withLangCookie(request, response);
  }

  if (pathname.startsWith("/dashboard/") && !isAuthenticated) {
    const response = redirect(request, "/login");
    return withLangCookie(request, response);
  }

  if (pathname === "/login" || pathname.startsWith("/dashboard/")) {
    const response = rewrite(request, `/${lang}${pathname}`);
    return withLangCookie(request, response);
  }

  return withLangCookie(request, NextResponse.next());
}

export const config = {
  matcher: ["/((?!api|_next|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)"],
};