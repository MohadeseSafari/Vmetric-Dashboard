"use client";

import { useQuery } from "@tanstack/react-query";
import type { ToastErrorMeta } from "@/providers/app-query-provider";
import { listPlatforms } from "@/services/rawg-api";

export const platformsQueryKeys = {
  all: ["rawg-platforms"] as const
};

type UsePlatformsQueryOptions = {
  enabled?: boolean;
  meta?: ToastErrorMeta;
};

export function usePlatformsQuery(options?: UsePlatformsQueryOptions) {
  return useQuery({
    queryKey: platformsQueryKeys.all,
    queryFn: ({ signal }) => listPlatforms(signal),
    staleTime: 24 * 60 * 60_000,
    gcTime: 48 * 60 * 60_000,
    enabled: options?.enabled,
    meta: options?.meta
  });
}

