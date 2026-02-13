import Link from "next/link";
import { getDictionary } from "@/i18n/get-dictionary";
import LanguageSwitcher from "@/src/components/common/language-switcher";
import ThemeToggle from "@/src/components/common/theme-toggle";
import { BrandMark } from "@/src/components/common/brand/brand-mark";

type SiteHeaderProps = {
  locale: string;
};

export default async function SiteHeader({ locale }: SiteHeaderProps) {
  const t = await getDictionary("nav");

  return (
    <header className="border-b border-slate-200/70 bg-white/70 backdrop-blur dark:border-slate-800/70 dark:bg-slate-950/60">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
        <div className="flex items-center gap-6">
          <Link
            href={`/${locale}`}
            className="inline-flex items-center gap-2 text-slate-900 transition-colors hover:text-primary-600 dark:text-slate-100 dark:hover:text-primary-300"
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg border border-primary-200/70 bg-linear-to-br from-primary-200/70 to-primary-100 shadow-sm dark:border-primary-500/30 dark:from-primary-500/20 dark:to-primary-500/10">
              <BrandMark className="h-5 w-5" />
            </span>
            <span className="font-heading text-lg font-semibold tracking-tight">Vemetric</span>
          </Link>
          <nav className="hidden items-center gap-4 text-sm text-slate-600 dark:text-slate-300 md:flex">
            <Link href={`/${locale}`}>{t("home")}</Link>
            <Link href={`/${locale}/dashboard`}>{t("dashboard")}</Link>
            <Link href={`/${locale}/games`}>{t("games")}</Link>
            <Link href={`/${locale}/demo/select`}>{t("demo")}</Link>
            <Link href={`/${locale}/login`}>{t("login")}</Link>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

