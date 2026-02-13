import type { NextRequest } from "next/server";
import { endpointUrls } from "@/lib/endpointUrls";
import { type GenresResponse } from "@/types/games/rawg";
import { fetchRawgJson, jsonError, jsonWithCache, RawgProxyError } from "../rawg-utils";

function normalizeGenresPayload(payload: Partial<GenresResponse>): GenresResponse {
  return {
    count: typeof payload.count === "number" ? payload.count : 0,
    next: typeof payload.next === "string" ? payload.next : null,
    previous: typeof payload.previous === "string" ? payload.previous : null,
    results: Array.isArray(payload.results) ? payload.results : []
  };
}

export async function GET(_request: NextRequest) {
  try {
    const payload = await fetchRawgJson<GenresResponse>({
      path: endpointUrls.provider.rawg.genres,
      params: {
        page_size: 40
      },
      revalidate: 86_400
    });

    return jsonWithCache(normalizeGenresPayload(payload), {
      sMaxAge: 86_400,
      staleWhileRevalidate: 604_800
    });
  } catch (error) {
    if (error instanceof RawgProxyError) {
      return jsonError(error.message, error.status, error.details);
    }

    return jsonError("Failed to load genres.", 500);
  }
}


