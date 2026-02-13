import { getDictionary } from "@/i18n/get-dictionary";
import HeadlessSelect from "@/src/components/common/headless-select";

export default async function SelectDemoPage() {
  const t = await getDictionary("demo");

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-100">
          {t("title")}
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          {t("subtitle")}
        </p>
      </div>
      <div className="max-w-sm rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm dark:border-slate-800/70 dark:bg-slate-950">
        <HeadlessSelect />
      </div>
    </section>
  );
}
