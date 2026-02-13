"use client";

import { useQuery } from "@tanstack/react-query";
import type { ToastErrorMeta } from "@/providers/app-query-provider";
import { getProductById } from "@/services/products-api";

export const productQueryKeys = {
  all: ["product"] as const,
  detail: (productId: number) => [...productQueryKeys.all, productId] as const
};

type UseProductQueryOptions = {
  enabled?: boolean;
  meta?: ToastErrorMeta;
};

export function useProductQuery(
  productId: number,
  options?: UseProductQueryOptions
) {
  return useQuery({
    queryKey: productQueryKeys.detail(productId),
    queryFn: ({ signal }) => getProductById(productId, signal),
    enabled: (options?.enabled ?? true) && Number.isInteger(productId) && productId > 0,
    staleTime: 60_000,
    gcTime: 300_000,
    meta: options?.meta
  });
}

