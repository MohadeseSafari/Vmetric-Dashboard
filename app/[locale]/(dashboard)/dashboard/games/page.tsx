import AppQueryProvider from "@/providers/app-query-provider";
import GamesPageClient from "@/src/components/games/games-page-client";
import { Suspense } from "react";

export default function LocalizedGamesPage() {
  return (
    <AppQueryProvider>
      <Suspense fallback={null}>
        <GamesPageClient />
      </Suspense>
    </AppQueryProvider>
  );
}

