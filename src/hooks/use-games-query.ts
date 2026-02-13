"use client";

import {
  keepPreviousData,
  type QueryClient,
  useQuery,
  useQueryClient
} from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { parseNumericIdList, resolvePagination } from "@/lib/helper";
import type { ToastErrorMeta } from "@/providers/app-query-provider";
import { listGames } from "@/services/rawg-api";
import {
  DEFAULT_GAMES_ORDERING,
  DEFAULT_GAMES_PAGE,
  DEFAULT_GAMES_PAGE_SIZE,
  type RawgGamesQueryParams,
  type RawgOrdering
} from "@/types/games/rawg";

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

const normalizeParams = (
  params: Partial<RawgGamesQueryParams>
): RawgGamesQueryParams => {
  const pagination = resolvePagination(params.page, params.pageSize, {
    defaultPage: DEFAULT_GAMES_PAGE,
    defaultPageSize: DEFAULT_GAMES_PAGE_SIZE
  });

  return {
    q: params.q?.trim() || undefined,
    genre: parseNumericIdList(params.genre),
    platform: parseNumericIdList(params.platform),
    ordering: normalizeOrdering(params.ordering),
    page: pagination.page,
    pageSize: pagination.pageSize
  };
};

export const gamesQueryKeys = {
  all: ["rawg-games"] as const,
  list: (params: RawgGamesQueryParams) => [...gamesQueryKeys.all, params] as const
};

type UseGamesQueryOptions = {
  enabled?: boolean;
  meta?: ToastErrorMeta;
};

export const useGamesQuery = (
  params: Partial<RawgGamesQueryParams>,
  options?: UseGamesQueryOptions
) => {
  const queryClient = useQueryClient();
  const normalizedParams = useMemo(
    () => normalizeParams(params),
    [params.genre, params.ordering, params.page, params.pageSize, params.platform, params.q]
  );

  const query = useQuery({
    queryKey: gamesQueryKeys.list(normalizedParams),
    queryFn: ({ signal }) => listGames(normalizedParams, signal),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
    gcTime: 600_000,
    enabled: options?.enabled,
    meta: options?.meta
  });

  const invalidate = useCallback(
    () => queryClient.invalidateQueries({ queryKey: gamesQueryKeys.all }),
    [queryClient]
  );

  return {
    ...query,
    params: normalizedParams,
    invalidate
  };
};

export const invalidateGamesQueries = (queryClient: QueryClient) =>
  queryClient.invalidateQueries({ queryKey: gamesQueryKeys.all });


