import type { Metadata } from "next";
import { bodyFont, headingFont } from "@/lib/fonts";
import { getServerLang } from "@/lib/i18n";
import { LanguageProvider } from "@/providers/language-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Vemetric Admin Console",
    template: "%s | Vemetric",
  },
  description:
    "Vemetric admin dashboard for monitoring users, products, and games in one workspace.",
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const lang = await getServerLang();
  const dir = lang === "fa" ? "rtl" : "ltr";

  return (
    <html
      lang={lang}
      dir={dir}
      className={`${bodyFont.variable} ${headingFont.variable}`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        <LanguageProvider initialLang={lang}>{children}</LanguageProvider>
      </body>
    </html>
  );
}
