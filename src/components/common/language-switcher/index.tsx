"use client";

import { cn } from "@/lib/cn";
import { useLocale } from "next-intl";
import { usePathname, useRouter } from "next/navigation";
import { useDictionary } from "@/i18n/use-dictionary";
import { locales, type Locale } from "@/i18n/routing";
import { Languages } from "lucide-react";

type LanguageSwitcherProps = {
  className?: string;
};

export default function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const t = useDictionary("language");

  const currentLocaleIndex = locales.indexOf(locale);
  const nextLocale =
    locales[(currentLocaleIndex + 1 + locales.length) % locales.length] ?? locales[0];

  const handleChange = (nextLocale: Locale) => {
    if (nextLocale === locale) {
      return;
    }

    const segments = pathname.split("/");
    if (segments.length > 1) {
      segments[1] = nextLocale;
    }

    const nextPath = segments.join("/") || `/${nextLocale}`;
    router.replace(nextPath);
  };

  return (
    <button
      type="button"
      onClick={() => handleChange(nextLocale)}
      aria-label={`${t("label")}: ${locale.toUpperCase()} -> ${nextLocale.toUpperCase()}`}
      title={`${t("label")}: ${locale.toUpperCase()} -> ${nextLocale.toUpperCase()}`}
      className={cn(
        "inline-flex h-9 items-center gap-2 rounded-xl border border-border/80 bg-card/95 px-2.5 text-neutral-600 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className
      )}
    >
      <span
        className="grid h-5 w-5 place-items-center rounded-md bg-primary-100 text-primary-600 dark:bg-primary-500/15 dark:text-primary-300"
        aria-hidden="true"
      >
        <Languages className="h-3.5 w-3.5" />
      </span>
      <span className="min-w-7 text-center text-[11px] font-semibold uppercase tracking-[0.08em] text-foreground">
        {locale.toUpperCase()}
      </span>
    </button>
  );
}
