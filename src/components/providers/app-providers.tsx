"use client";

import { NextIntlClientProvider, type AbstractIntlMessages } from "next-intl";
import type { ReactNode } from "react";
import { ThemeProvider } from "@/src/components/providers/theme-provider";
import { Toaster } from "@/src/components/ui/sonner/sonner";
import AppQueryProvider from "@/src/providers/app-query-provider";

type AppProvidersProps = {
  children: ReactNode;
  locale: string;
  messages: AbstractIntlMessages;
  timeZone?: string;
};

export default function AppProviders({
  children,
  locale,
  messages,
  timeZone
}: AppProvidersProps) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      disableTransitionOnChange
      storageKey="task-front-theme"
    >
      <AppQueryProvider>
        <NextIntlClientProvider locale={locale} messages={messages} timeZone={timeZone}>
          {children}
          <Toaster position="bottom-right" closeButton />
        </NextIntlClientProvider>
      </AppQueryProvider>
    </ThemeProvider>
  );
}


