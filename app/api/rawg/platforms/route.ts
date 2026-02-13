import type { NextRequest } from "next/server";
import { endpointUrls } from "@/lib/endpointUrls";
import { type PlatformsResponse } from "@/types/games/rawg";
import { fetchRawgJson, jsonError, jsonWithCache, RawgProxyError } from "../rawg-utils";

function normalizePlatformsPayload(
  payload: Partial<PlatformsResponse>
): PlatformsResponse {
  return {
    count: typeof payload.count === "number" ? payload.count : 0,
    next: typeof payload.next === "string" ? payload.next : null,
    previous: typeof payload.previous === "string" ? payload.previous : null,
    results: Array.isArray(payload.results) ? payload.results : []
  };
}

export async function GET(_request: NextRequest) {
  try {
    const payload = await fetchRawgJson<PlatformsResponse>({
      path: endpointUrls.provider.rawg.platformsParents,
      params: {
        page_size: 30
      },
      revalidate: 86_400
    });

    return jsonWithCache(normalizePlatformsPayload(payload), {
      sMaxAge: 86_400,
      staleWhileRevalidate: 604_800
    });
  } catch (error) {
    if (error instanceof RawgProxyError) {
      return jsonError(error.message, error.status, error.details);
    }

    return jsonError("Failed to load platforms.", 500);
  }
}


