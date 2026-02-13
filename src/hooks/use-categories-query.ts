"use client";

import { useQuery } from "@tanstack/react-query";
import { getCategories } from "@/services/products-api";
import type { ToastErrorMeta } from "@/providers/app-query-provider";

export const categoriesQueryKeys = {
  all: ["products-categories"] as const
};

type UseCategoriesQueryOptions = {
  enabled?: boolean;
  meta?: ToastErrorMeta;
};

export function useCategoriesQuery(options?: UseCategoriesQueryOptions) {
  return useQuery({
    queryKey: categoriesQueryKeys.all,
    queryFn: ({ signal }) => getCategories(signal),
    staleTime: 5 * 60_000,
    gcTime: 10 * 60_000,
    enabled: options?.enabled,
    meta: options?.meta
  });
}

