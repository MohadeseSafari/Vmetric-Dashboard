import type { NextRequest } from "next/server";
import { endpointUrls } from "@/lib/endpointUrls";
import { type RawgGame } from "@/types/games/rawg";
import {
  fetchRawgJson,
  jsonError,
  jsonWithCache,
  parseIdFromPathSegment,
  RawgProxyError
} from "../../rawg-utils";

type GameDetailsRouteProps = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: NextRequest, context: GameDetailsRouteProps) {
  const { id } = await context.params;
  const gameId = parseIdFromPathSegment(id);

  if (!gameId) {
    return jsonError("Invalid game id.", 400);
  }

  try {
    const payload = await fetchRawgJson<RawgGame>({
      path: endpointUrls.provider.rawg.gameById(gameId),
      revalidate: 600
    });

    return jsonWithCache(payload, {
      sMaxAge: 600,
      staleWhileRevalidate: 3600
    });
  } catch (error) {
    if (error instanceof RawgProxyError) {
      return jsonError(error.message, error.status, error.details);
    }

    return jsonError("Failed to load game details.", 500);
  }
}


