import type { NextRequest } from "next/server";
import { endpointUrls } from "@/lib/endpointUrls";
import { type ScreenshotsResponse } from "@/types/games/rawg";
import {
  fetchRawgJson,
  jsonError,
  jsonWithCache,
  parseIdFromPathSegment,
  RawgProxyError
} from "../../../rawg-utils";

type GameScreenshotsRouteProps = {
  params: Promise<{
    id: string;
  }>;
};

function normalizeScreenshotsPayload(
  payload: Partial<ScreenshotsResponse>
): ScreenshotsResponse {
  return {
    count: typeof payload.count === "number" ? payload.count : 0,
    next: typeof payload.next === "string" ? payload.next : null,
    previous: typeof payload.previous === "string" ? payload.previous : null,
    results: Array.isArray(payload.results) ? payload.results : []
  };
}

export async function GET(_request: NextRequest, context: GameScreenshotsRouteProps) {
  const { id } = await context.params;
  const gameId = parseIdFromPathSegment(id);

  if (!gameId) {
    return jsonError("Invalid game id.", 400);
  }

  try {
    const payload = await fetchRawgJson<ScreenshotsResponse>({
      path: endpointUrls.provider.rawg.gameScreenshotsById(gameId),
      params: {
        page_size: 12
      },
      revalidate: 600
    });

    return jsonWithCache(normalizeScreenshotsPayload(payload), {
      sMaxAge: 600,
      staleWhileRevalidate: 1800
    });
  } catch (error) {
    if (error instanceof RawgProxyError) {
      return jsonError(error.message, error.status, error.details);
    }

    return jsonError("Failed to load game screenshots.", 500);
  }
}


