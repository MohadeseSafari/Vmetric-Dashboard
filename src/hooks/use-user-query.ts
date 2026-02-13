"use client";

import { useQuery } from "@tanstack/react-query";
import { resolveLimitSkip } from "@/lib/helper";
import type { ToastErrorMeta } from "@/providers/app-query-provider";
import {
  getUser,
  getUserCarts,
  getUserPosts,
  getUserTodos
} from "@/services/users-api";
import { usersQueryKeys } from "@/hooks/use-users-query";

type UseUserQueryOptions = {
  enabled?: boolean;
  meta?: ToastErrorMeta;
};

type UseUserSubresourceQueryOptions = UseUserQueryOptions & {
  limit?: number;
  skip?: number;
};

const isValidUserId = (userId: number) => Number.isInteger(userId) && userId > 0;

export const useUserQuery = (userId: number, options?: UseUserQueryOptions) => {
  return useQuery({
    queryKey: usersQueryKeys.detail(userId),
    queryFn: ({ signal }) => getUser(userId, signal),
    enabled: (options?.enabled ?? true) && isValidUserId(userId),
    staleTime: 30_000,
    gcTime: 300_000,
    meta: options?.meta
  });
};

export const useUserPostsQuery = (
  userId: number,
  options?: UseUserSubresourceQueryOptions
) => {
  const { limit, skip } = resolveLimitSkip(options?.limit, options?.skip, {
    defaultLimit: 10,
    defaultSkip: 0
  });

  return useQuery({
    queryKey: usersQueryKeys.posts(userId, { limit, skip }),
    queryFn: ({ signal }) => getUserPosts(userId, { limit, skip }, signal),
    enabled: (options?.enabled ?? true) && isValidUserId(userId),
    staleTime: 30_000,
    gcTime: 300_000,
    meta: options?.meta
  });
};

export const useUserTodosQuery = (
  userId: number,
  options?: UseUserSubresourceQueryOptions
) => {
  const { limit, skip } = resolveLimitSkip(options?.limit, options?.skip, {
    defaultLimit: 10,
    defaultSkip: 0
  });

  return useQuery({
    queryKey: usersQueryKeys.todos(userId, { limit, skip }),
    queryFn: ({ signal }) => getUserTodos(userId, { limit, skip }, signal),
    enabled: (options?.enabled ?? true) && isValidUserId(userId),
    staleTime: 30_000,
    gcTime: 300_000,
    meta: options?.meta
  });
};

export const useUserCartsQuery = (
  userId: number,
  options?: UseUserSubresourceQueryOptions
) => {
  const { limit, skip } = resolveLimitSkip(options?.limit, options?.skip, {
    defaultLimit: 10,
    defaultSkip: 0
  });

  return useQuery({
    queryKey: usersQueryKeys.carts(userId, { limit, skip }),
    queryFn: ({ signal }) => getUserCarts(userId, { limit, skip }, signal),
    enabled: (options?.enabled ?? true) && isValidUserId(userId),
    staleTime: 30_000,
    gcTime: 300_000,
    meta: options?.meta
  });
};

