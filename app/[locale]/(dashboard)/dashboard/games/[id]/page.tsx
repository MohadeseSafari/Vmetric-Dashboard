import AppQueryProvider from "@/providers/app-query-provider";
import GameDetailsPageClient from "@/src/components/games/game-details-page-client";

type LocalizedGameDetailsPageProps = {
  params: Promise<{
    id: string;
    locale: string;
  }>;
};

export default async function LocalizedGameDetailsPage({
  params
}: LocalizedGameDetailsPageProps) {
  const { id } = await params;
  const gameId = Number(id);

  return (
    <AppQueryProvider>
      <GameDetailsPageClient gameId={gameId} />
    </AppQueryProvider>
  );
}

