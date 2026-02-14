"use client";

import { cn } from "@/lib/cn";
import { defaultLocale, locales, type Locale } from "@/i18n/routing";
import { useDictionary } from "@/i18n/use-dictionary";
import { useLanguage } from "@/providers/language-provider";
import { useLocale } from "next-intl";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type LanguageSwitcherProps = {
  className?: string;
};

const localePrefixPattern = new RegExp(`^/(${locales.join("|")})(?=/|$)`);

function stripLocalePrefix(pathname: string): string {
  const strippedPath = pathname.replace(localePrefixPattern, "");
  return strippedPath.length > 0 ? strippedPath : "/";
}

function localizePath(pathname: string, locale: Locale): string {
  const normalizedPath = stripLocalePrefix(pathname);

  if (locale === defaultLocale) {
    return normalizedPath;
  }

  return normalizedPath === "/" ? `/${locale}` : `/${locale}${normalizedPath}`;
}

export default function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const searchParams = useSearchParams();
  const { setLang } = useLanguage();
  const t = useDictionary("language");

  const currentLocaleIndex = locales.indexOf(locale);
  const nextLocale =
    locales[(currentLocaleIndex + 1 + locales.length) % locales.length] ?? locales[0];

  const handleChange = (targetLocale: Locale) => {
    if (targetLocale === locale) {
      return;
    }

    setLang(targetLocale);

    const nextPath = localizePath(pathname, targetLocale);
    const query = searchParams.toString();
    router.replace(query ? `${nextPath}?${query}` : nextPath);
  };

  return (
    <button
      type="button"
      onClick={() => handleChange(nextLocale)}
      aria-label={`${t("label")}: ${locale.toUpperCase()} -> ${nextLocale.toUpperCase()}`}
      title={`${t("label")}: ${locale.toUpperCase()} -> ${nextLocale.toUpperCase()}`}
      className={cn(
        "inline-flex h-9 items-center rounded-md border border-border/80 bg-card/95 px-2.5 text-neutral-600 dark:text-neutral-200 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className
      )}
    >
      <span className="text-center text-[11px] font-semibold uppercase tracking-[0.08em] text-foreground">
        {locale.toUpperCase()}
      </span>
    </button>
  );
}
