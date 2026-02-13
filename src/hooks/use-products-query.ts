"use client";

import {
  keepPreviousData,
  type QueryClient,
  useQuery,
  useQueryClient
} from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { resolvePagination } from "@/lib/helper";
import type { ToastErrorMeta } from "@/providers/app-query-provider";
import { getProducts } from "@/services/products-api";
import {
  DEFAULT_PRODUCTS_PAGE_SIZE,
  type ProductsQueryParams
} from "@/types/products";

export const productsQueryKeys = {
  all: ["products"] as const,
  list: (params: ProductsQueryParams) => [...productsQueryKeys.all, params] as const
};

type UseProductsQueryOptions = {
  enabled?: boolean;
  meta?: ToastErrorMeta;
};

const normalizeParams = (params: ProductsQueryParams): ProductsQueryParams => {
  const pagination = resolvePagination(params.page, params.pageSize, {
    defaultPage: 1,
    defaultPageSize: DEFAULT_PRODUCTS_PAGE_SIZE
  });

  return {
    q: params.q?.trim() || undefined,
    category: params.category?.trim() || undefined,
    page: pagination.page,
    pageSize: pagination.pageSize,
    sortBy: params.sortBy,
    order: params.order
  };
};

export const useProductsQuery = (
  params: ProductsQueryParams,
  options?: UseProductsQueryOptions
) => {
  const queryClient = useQueryClient();
  const normalizedParams = useMemo(
    () => normalizeParams(params),
    [
      params.category,
      params.order,
      params.page,
      params.pageSize,
      params.q,
      params.sortBy
    ]
  );

  const query = useQuery({
    queryKey: productsQueryKeys.list(normalizedParams),
    queryFn: ({ signal }) => getProducts(normalizedParams, signal),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    gcTime: 300_000,
    enabled: options?.enabled,
    meta: options?.meta
  });

  const invalidate = useCallback(
    () => queryClient.invalidateQueries({ queryKey: productsQueryKeys.all }),
    [queryClient]
  );

  return {
    ...query,
    invalidate
  };
};

export const invalidateProductsQueries = (queryClient: QueryClient) =>
  queryClient.invalidateQueries({ queryKey: productsQueryKeys.all });

