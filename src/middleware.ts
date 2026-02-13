import createMiddleware from "next-intl/middleware";
import { defaultLocale, localePrefix, locales } from "@/i18n/routing";

export default createMiddleware({
  locales,
  defaultLocale,
  localePrefix
});

export const config = {
  // Ignore Next.js assets, static files, and API routes.
  matcher: ["/((?!.*\\/_next\\/|.*\\..*|api).*)"]
};
