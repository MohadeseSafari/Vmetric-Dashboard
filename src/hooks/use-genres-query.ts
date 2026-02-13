"use client";

import { useQuery } from "@tanstack/react-query";
import type { ToastErrorMeta } from "@/providers/app-query-provider";
import { listGenres } from "@/services/rawg-api";

export const genresQueryKeys = {
  all: ["rawg-genres"] as const
};

type UseGenresQueryOptions = {
  enabled?: boolean;
  meta?: ToastErrorMeta;
};

export function useGenresQuery(options?: UseGenresQueryOptions) {
  return useQuery({
    queryKey: genresQueryKeys.all,
    queryFn: ({ signal }) => listGenres(signal),
    staleTime: 24 * 60 * 60_000,
    gcTime: 48 * 60 * 60_000,
    enabled: options?.enabled,
    meta: options?.meta
  });
}

