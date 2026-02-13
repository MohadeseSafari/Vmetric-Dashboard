import AppProviders from "@/src/components/providers/app-providers";
import FloatingLocaleControls from "@/src/components/layout/header/floating-locale-controls";
import { locales } from "@/i18n/routing";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { getMessages, getTimeZone, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const messages = await getMessages();
  const timeZone = (await getTimeZone()) ?? "UTC";

  return (
    <AppProviders locale={locale} messages={messages} timeZone={timeZone}>
      <FloatingLocaleControls locale={locale} />
      <main className="w-full">{children}</main>
      <Analytics />
      <SpeedInsights />
    </AppProviders>
  );
}

