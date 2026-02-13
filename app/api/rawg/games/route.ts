import type { NextRequest } from "next/server";
import { z } from "zod";
import { endpointUrls } from "@/lib/endpointUrls";
import { type GameListResponse, type RawgOrdering } from "@/types/games/rawg";
import {
  fetchRawgJson,
  jsonError,
  jsonWithCache,
  RawgProxyError
} from "../rawg-utils";

const ORDERING_VALUES = [
  "-rating",
  "rating",
  "-released",
  "released",
  "name",
  "-name",
  "-metacritic",
  "metacritic"
] as const satisfies readonly RawgOrdering[];

const gamesQuerySchema = z.object({
  search: z.string().trim().min(1).max(120).optional(),
  genres: z.string().trim().optional(),
  platforms: z.string().trim().optional(),
  dates: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2},\d{4}-\d{2}-\d{2}$/)
    .optional(),
  ordering: z.enum(ORDERING_VALUES).default("-rating"),
  page: z.coerce.number().int().min(1).max(500).default(1),
  page_size: z.coerce.number().int().min(1).max(48).default(12)
});

function parseIds(rawValue?: string) {
  if (!rawValue) {
    return {
      value: undefined
    };
  }

  const tokens = rawValue
    .split(",")
    .map((token) => token.trim())
    .filter(Boolean);

  if (tokens.length === 0) {
    return {
      value: undefined
    };
  }

  if (tokens.some((token) => !/^\d+$/.test(token))) {
    return {
      error: "Filter identifiers must be numeric and comma-separated."
    };
  }

  return {
    value: [...new Set(tokens)].join(",")
  };
}

function normalizeListPayload(payload: Partial<GameListResponse>): GameListResponse {
  return {
    count: typeof payload.count === "number" ? payload.count : 0,
    next: typeof payload.next === "string" ? payload.next : null,
    previous: typeof payload.previous === "string" ? payload.previous : null,
    results: Array.isArray(payload.results) ? payload.results : []
  };
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const parsedQuery = gamesQuerySchema.safeParse({
    search: searchParams.get("search") ?? searchParams.get("q") ?? undefined,
    genres: searchParams.get("genres") ?? searchParams.get("genre") ?? undefined,
    platforms:
      searchParams.get("platforms") ?? searchParams.get("platform") ?? undefined,
    dates: searchParams.get("dates") ?? undefined,
    ordering: searchParams.get("ordering") ?? searchParams.get("sort") ?? undefined,
    page: searchParams.get("page") ?? undefined,
    page_size: searchParams.get("page_size") ?? searchParams.get("pageSize") ?? undefined
  });

  if (!parsedQuery.success) {
    return jsonError("Invalid query parameters for games endpoint.", 400, parsedQuery.error.flatten());
  }

  const genreIds = parseIds(parsedQuery.data.genres);
  if (genreIds.error) {
    return jsonError(genreIds.error, 400);
  }

  const platformIds = parseIds(parsedQuery.data.platforms);
  if (platformIds.error) {
    return jsonError(platformIds.error, 400);
  }

  try {
    const payload = await fetchRawgJson<GameListResponse>({
      path: endpointUrls.provider.rawg.games,
      params: {
        search: parsedQuery.data.search,
        genres: genreIds.value,
        platforms: platformIds.value,
        dates: parsedQuery.data.dates,
        ordering: parsedQuery.data.ordering,
        page: parsedQuery.data.page,
        page_size: parsedQuery.data.page_size
      },
      revalidate: 60
    });

    return jsonWithCache(normalizeListPayload(payload), {
      sMaxAge: 60,
      staleWhileRevalidate: 300
    });
  } catch (error) {
    if (error instanceof RawgProxyError) {
      return jsonError(error.message, error.status, error.details);
    }

    return jsonError("Failed to load games.", 500);
  }
}


