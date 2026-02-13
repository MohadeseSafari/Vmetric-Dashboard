"use client";

import Link from "next/link";
import { useLocale } from "next-intl";
import { useDictionary } from "@/i18n/use-dictionary";

const stats = ["activeUsers", "newOrders", "latency"] as const;

export default function DashboardOverview() {
  const locale = useLocale();
  const t = useDictionary("dashboardOverview");

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-neutral-800 dark:text-neutral-100">
          {t("title")}
        </h1>
        <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
          {t("subtitle")}
        </p>
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {stats.map((statKey) => (
          <article
            key={statKey}
            className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-700 dark:bg-neutral-900"
          >
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              {t(`stats.${statKey}.label`)}
            </p>
            <p className="mt-1 text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
              {t(`stats.${statKey}.value`)}
            </p>
            <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
              {t(`stats.${statKey}.help`)}
            </p>
          </article>
        ))}
      </div>
      <div className="flex flex-wrap gap-4">
        <Link
          href={`/${locale}/dashboard/users`}
          className="rounded-full border border-slate-300 px-4 py-2 text-sm text-slate-700 transition hover:border-slate-400 dark:border-slate-600 dark:text-slate-200"
        >
          {t("viewUsers")}
        </Link>
        <Link
          href={`/${locale}/dashboard/products`}
          className="rounded-full border border-slate-300 px-4 py-2 text-sm text-slate-700 transition hover:border-slate-400 dark:border-slate-600 dark:text-slate-200"
        >
          {t("viewProducts")}
        </Link>
      </div>
    </div>
  );
}
