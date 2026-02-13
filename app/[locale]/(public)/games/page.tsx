import Link from "next/link";
import { getDictionary } from "@/i18n/get-dictionary";
import { getGamesCached, hasRawgKey } from "@/services/rawg";

export default async function GamesPage({
  params
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getDictionary("games");

  if (!hasRawgKey) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
        {t("missingKey")}
      </div>
    );
  }

  const data = await getGamesCached(9);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-100">
          {t("title")}
        </h1>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {data?.results?.length ? (
          data.results.map((game) => (
            <Link
              key={game.id}
              href={`/${locale}/games/${game.id}`}
              className="group overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm transition hover:-translate-y-1 hover:border-slate-300 dark:border-slate-800/70 dark:bg-slate-950"
            >
              <div className="h-40 w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
                {game.background_image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={game.background_image}
                    alt={game.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : null}
              </div>
              <div className="p-4">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {game.name}
                </h2>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  {game.released ?? "\u2014"}
                </p>
              </div>
            </Link>
          ))
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">{t("empty")}</p>
        )}
      </div>
    </section>
  );
}
