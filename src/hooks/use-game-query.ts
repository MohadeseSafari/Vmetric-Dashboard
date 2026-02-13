"use client";

import { useQuery } from "@tanstack/react-query";
import type { ToastErrorMeta } from "@/providers/app-query-provider";
import { getGame, listScreenshots } from "@/services/rawg-api";

export const gameQueryKeys = {
  all: ["rawg-game"] as const,
  detail: (gameId: number) => [...gameQueryKeys.all, gameId] as const,
  screenshots: (gameId: number) =>
    [...gameQueryKeys.detail(gameId), "screenshots"] as const
};

type UseGameQueryOptions = {
  enabled?: boolean;
  meta?: ToastErrorMeta;
};

type UseGameScreenshotsQueryOptions = {
  enabled?: boolean;
  meta?: ToastErrorMeta;
};

export function useGameQuery(gameId: number, options?: UseGameQueryOptions) {
  return useQuery({
    queryKey: gameQueryKeys.detail(gameId),
    queryFn: ({ signal }) => getGame(gameId, signal),
    enabled: (options?.enabled ?? true) && Number.isInteger(gameId) && gameId > 0,
    staleTime: 5 * 60_000,
    gcTime: 15 * 60_000,
    meta: options?.meta
  });
}

export function useGameScreenshotsQuery(
  gameId: number,
  options?: UseGameScreenshotsQueryOptions
) {
  return useQuery({
    queryKey: gameQueryKeys.screenshots(gameId),
    queryFn: ({ signal }) => listScreenshots(gameId, signal),
    enabled: (options?.enabled ?? true) && Number.isInteger(gameId) && gameId > 0,
    staleTime: 10 * 60_000,
    gcTime: 30 * 60_000,
    meta: options?.meta
  });
}

