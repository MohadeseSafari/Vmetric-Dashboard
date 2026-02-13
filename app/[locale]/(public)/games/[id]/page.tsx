import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n/get-dictionary";
import { getGame, hasRawgKey } from "@/services/rawg";

type GamePageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export async function generateMetadata({
  params
}: GamePageProps): Promise<Metadata> {
  const { id } = await params;
  const t = await getDictionary("gameDetails");

  if (!hasRawgKey) {
    return {
      title: t("metadataTitle"),
      description: t("metadataMissingKeyDescription")
    };
  }

  try {
    const game = await getGame(id);
    return {
      title: game.name,
      description: game.description_raw?.slice(0, 160) ?? t("metadataFallbackDescription")
    };
  } catch {
    return {
      title: t("metadataNotFoundTitle"),
      description: t("metadataNotFoundDescription")
    };
  }
}

export default async function GamePage({ params }: GamePageProps) {
  const { id } = await params;
  const t = await getDictionary("gameDetails");

  if (!hasRawgKey) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
        {t("missingKey")}
      </div>
    );
  }

  const game = await getGame(id).catch(() => null);
  if (!game) {
    notFound();
  }

  return (
    <article className="space-y-6">
      <div className="overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-sm dark:border-slate-800/70 dark:bg-slate-950">
        {game.background_image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={game.background_image}
            alt={game.name}
            className="h-64 w-full object-cover"
          />
        ) : null}
        <div className="p-6">
          <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-100">
            {game.name}
          </h1>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            {t("released")}: {game.released ?? t("unknownRelease")}
          </p>
          <p className="mt-4 max-w-3xl text-sm text-slate-600 dark:text-slate-300">
            {game.description_raw ?? t("noDescription")}
          </p>
        </div>
      </div>
    </article>
  );
}
