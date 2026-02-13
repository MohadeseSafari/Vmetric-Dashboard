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
import { getUsers } from "@/services/users-api";
import {
  DEFAULT_USERS_PAGE_SIZE,
  type SortOrder,
  type UserFilterKey,
  type UserGender,
  type UserRole,
  type UsersQueryParams,
  type UsersSortBy
} from "@/types/users";

export type NormalizedUsersQueryParams = {
  q?: string;
  filterKey?: UserFilterKey;
  filterValue?: string;
  gender?: UserGender;
  role?: UserRole;
  page: number;
  pageSize: number;
  sortBy?: UsersSortBy;
  order?: SortOrder;
};

export const usersQueryKeys = {
  all: ["users"] as const,
  lists: () => [...usersQueryKeys.all, "list"] as const,
  list: (params: NormalizedUsersQueryParams) => [...usersQueryKeys.lists(), params] as const,
  details: () => [...usersQueryKeys.all, "detail"] as const,
  detail: (id: number) => [...usersQueryKeys.details(), id] as const,
  posts: (id: number, params?: { limit?: number; skip?: number }) =>
    [...usersQueryKeys.detail(id), "posts", params ?? {}] as const,
  todos: (id: number, params?: { limit?: number; skip?: number }) =>
    [...usersQueryKeys.detail(id), "todos", params ?? {}] as const,
  carts: (id: number, params?: { limit?: number; skip?: number }) =>
    [...usersQueryKeys.detail(id), "carts", params ?? {}] as const
};

type UseUsersQueryOptions = {
  enabled?: boolean;
  meta?: ToastErrorMeta;
};

const normalizeUsersParams = (
  params: UsersQueryParams
): NormalizedUsersQueryParams => {
  const filterKey = params.filterKey?.trim() || undefined;
  const filterValue = params.filterValue?.trim() || undefined;

  const gender = params.gender?.trim() || undefined;
  const role = params.role?.trim() || undefined;

  const fallbackFilter =
    !filterKey || !filterValue
      ? gender
        ? { key: "gender" as const, value: gender }
        : role
          ? { key: "role" as const, value: role }
          : undefined
      : undefined;

  const pagination = resolvePagination(params.page, params.pageSize, {
    defaultPage: 1,
    defaultPageSize: DEFAULT_USERS_PAGE_SIZE
  });

  return {
    q: params.q?.trim() || undefined,
    filterKey: filterKey ?? fallbackFilter?.key,
    filterValue: filterValue ?? fallbackFilter?.value,
    gender,
    role,
    page: pagination.page,
    pageSize: pagination.pageSize,
    sortBy: params.sortBy,
    order: params.sortBy ? params.order ?? "asc" : undefined
  };
};

export const useUsersQuery = (
  params: UsersQueryParams,
  options?: UseUsersQueryOptions
) => {
  const queryClient = useQueryClient();
  const normalizedParams = useMemo(
    () => normalizeUsersParams(params),
    [
      params.gender,
      params.order,
      params.page,
      params.pageSize,
      params.q,
      params.role,
      params.sortBy,
      params.filterKey,
      params.filterValue
    ]
  );

  const query = useQuery({
    queryKey: usersQueryKeys.list(normalizedParams),
    queryFn: ({ signal }) => getUsers(normalizedParams, signal),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    gcTime: 300_000,
    enabled: options?.enabled,
    meta: options?.meta
  });

  const invalidate = useCallback(
    () => queryClient.invalidateQueries({ queryKey: usersQueryKeys.lists() }),
    [queryClient]
  );

  return {
    ...query,
    invalidate
  };
};

export const invalidateUsersQueries = (queryClient: QueryClient) =>
  queryClient.invalidateQueries({ queryKey: usersQueryKeys.lists() });

