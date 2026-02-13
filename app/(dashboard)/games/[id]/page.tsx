import AppQueryProvider from "@/providers/app-query-provider";
import GameDetailsPageClient from "@/src/components/games/game-details-page-client";

type GameDetailsPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function GameDetailsPage({ params }: GameDetailsPageProps) {
  const { id } = await params;
  const gameId = Number(id);

  return (
    <AppQueryProvider>
      <GameDetailsPageClient gameId={gameId} />
    </AppQueryProvider>
  );
}

