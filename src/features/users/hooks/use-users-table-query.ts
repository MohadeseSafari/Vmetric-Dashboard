"use client";

import {
  keepPreviousData,
  useQuery,
  useQueryClient,
  type QueryClient
} from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import {
  getUsersTable,
  type UsersTableParams
} from "@/src/features/users/api/users-client";
import type { ToastErrorMeta } from "@/src/providers/app-query-provider";

export const usersTableQueryKeys = {
  all: ["users-table"] as const,
  list: (params: UsersTableParams) => [...usersTableQueryKeys.all, params] as const
};

type UseUsersTableQueryOptions = {
  enabled?: boolean;
  meta?: ToastErrorMeta;
};

function normalizeUsersParams(params: UsersTableParams): UsersTableParams {
  return {
    pageNumber: params.pageNumber,
    pageSize: params.pageSize,
    sortBy: params.sortBy,
    sortDir: params.sortDir,
    search: params.search?.trim() || undefined
  };
}

export function useUsersTableQuery(
  params: UsersTableParams,
  options?: UseUsersTableQueryOptions
) {
  const queryClient = useQueryClient();
  const normalizedParams = useMemo(
    () => normalizeUsersParams(params),
    [params.pageNumber, params.pageSize, params.sortBy, params.sortDir, params.search]
  );

  const query = useQuery({
    queryKey: usersTableQueryKeys.list(normalizedParams),
    queryFn: () => getUsersTable(normalizedParams),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    gcTime: 300_000,
    enabled: options?.enabled,
    meta: options?.meta
  });

  const invalidate = useCallback(
    () => queryClient.invalidateQueries({ queryKey: usersTableQueryKeys.all }),
    [queryClient]
  );

  return {
    ...query,
    invalidate
  };
}

export function invalidateUsersTableQueries(queryClient: QueryClient) {
  return queryClient.invalidateQueries({ queryKey: usersTableQueryKeys.all });
}

