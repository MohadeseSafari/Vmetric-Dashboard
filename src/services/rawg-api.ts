import {
  parseNumericIdList,
  resolvePagination
} from "@/lib/helper";
import { endpointUrls } from "@/lib/endpointUrls";
import { ApiClientError, appApiClient, type ApiQueryParams } from "@/services/api-client";
import {
  DEFAULT_GAMES_ORDERING,
  DEFAULT_GAMES_PAGE,
  DEFAULT_GAMES_PAGE_SIZE,
  type GameListResponse,
  type GenresResponse,
  type PlatformsResponse,
  type RawgGame,
  type RawgGamesQueryParams,
  type RawgOrdering,
  type ScreenshotsResponse
} from "@/types/games/rawg";

const MAX_PAGE_SIZE = 48;
const VALID_ORDERING = new Set<RawgOrdering>([
  "-rating",
  "rating",
  "-released",
  "released",
  "name",
  "-name",
  "-metacritic",
  "metacritic"
]);

const normalizeOrdering = (ordering?: string): RawgOrdering => {
  if (ordering && VALID_ORDERING.has(ordering as RawgOrdering)) {
    return ordering as RawgOrdering;
  }

  return DEFAULT_GAMES_ORDERING;
};

type RawgGamesQueryInput = Partial<RawgGamesQueryParams> & {
  sort?: string;
};

const normalizeGamesQueryParams = (
  params: RawgGamesQueryInput
): RawgGamesQueryParams => {
  const { page, pageSize } = resolvePagination(params.page, params.pageSize, {
    defaultPage: DEFAULT_GAMES_PAGE,
    defaultPageSize: DEFAULT_GAMES_PAGE_SIZE,
    maxPageSize: MAX_PAGE_SIZE
  });
  const orderingSource = params.ordering ?? params.sort;

  return {
    q: params.q?.trim() || undefined,
    genre: parseNumericIdList(params.genre),
    platform: parseNumericIdList(params.platform),
    ordering: normalizeOrdering(orderingSource),
    page,
    pageSize
  };
};

const toGamesListQueryParams = (params: RawgGamesQueryParams): ApiQueryParams => {
  return {
    search: params.q,
    genres: params.genre.length > 0 ? params.genre.join(",") : undefined,
    platforms: params.platform.length > 0 ? params.platform.join(",") : undefined,
    ordering: params.ordering,
    page: params.page,
    page_size: params.pageSize
  };
};

const createEmptyPaginatedResponse = <T>(): {
  count: number;
  next: null;
  previous: null;
  results: T[];
} => {
  return {
    count: 0,
    next: null,
    previous: null,
    results: []
  };
};

export async function listGames(
  params: RawgGamesQueryInput,
  signal?: AbortSignal
): Promise<GameListResponse> {
  const normalizedParams = normalizeGamesQueryParams(params);

  return appApiClient.get<GameListResponse>(endpointUrls.internal.rawg.games, {
    params: toGamesListQueryParams(normalizedParams),
    signal
  });
}

export async function getGame(gameId: number, signal?: AbortSignal): Promise<RawgGame | null> {
  if (!Number.isInteger(gameId) || gameId < 1) {
    return null;
  }

  try {
    return await appApiClient.get<RawgGame>(endpointUrls.internal.rawg.gameById(gameId), {
      signal
    });
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 404) {
      return null;
    }

    throw error;
  }
}

export const listGenres = (signal?: AbortSignal) =>
  appApiClient.get<GenresResponse>(endpointUrls.internal.rawg.genres, { signal });

export const listPlatforms = (signal?: AbortSignal) =>
  appApiClient.get<PlatformsResponse>(endpointUrls.internal.rawg.platforms, { signal });

export async function listScreenshots(
  gameId: number,
  signal?: AbortSignal
): Promise<ScreenshotsResponse> {
  if (!Number.isInteger(gameId) || gameId < 1) {
    return createEmptyPaginatedResponse();
  }

  try {
    return await appApiClient.get<ScreenshotsResponse>(
      endpointUrls.internal.rawg.gameScreenshotsById(gameId),
      { signal }
    );
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 404) {
      return createEmptyPaginatedResponse();
    }

    throw error;
  }
}


