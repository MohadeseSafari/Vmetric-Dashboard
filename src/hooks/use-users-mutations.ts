"use client";

import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { toast } from "sonner";
import { usersQueryKeys, type NormalizedUsersQueryParams } from "@/hooks/use-users-query";
import {
  addUser,
  deleteUser,
  matchesUserFilter,
  matchesUserSearch,
  updateUser
} from "@/services/users-api";
import type {
  CreateUserPayload,
  UpdateUserPayload,
  User,
  UsersResponse
} from "@/types/users";

type UpdateUserMutationInput = {
  userId: number;
  payload: UpdateUserPayload;
  method?: "PATCH" | "PUT";
};

function getListParamsFromQueryKey(queryKey: QueryKey): NormalizedUsersQueryParams | null {
  if (!Array.isArray(queryKey)) {
    return null;
  }

  if (queryKey.length < 3) {
    return null;
  }

  if (queryKey[0] !== "users" || queryKey[1] !== "list") {
    return null;
  }

  const params = queryKey[2];
  if (!params || typeof params !== "object") {
    return null;
  }

  return params as NormalizedUsersQueryParams;
}

function resolveFilters(params: NormalizedUsersQueryParams) {
  const filters: Array<{ key: string; value: string }> = [];
  const seen = new Set<string>();

  function appendFilter(key: string | undefined, value: string | undefined) {
    if (!key || !value) {
      return;
    }

    const normalizedKey = key.trim();
    const normalizedValue = value.trim();

    if (!normalizedKey || !normalizedValue) {
      return;
    }

    if (seen.has(normalizedKey)) {
      return;
    }

    seen.add(normalizedKey);
    filters.push({
      key: normalizedKey,
      value: normalizedValue
    });
  }

  appendFilter(params.filterKey, params.filterValue);
  appendFilter("gender", params.gender);
  appendFilter("role", params.role);

  return filters;
}

function doesUserMatchQuery(user: User, params: NormalizedUsersQueryParams | null) {
  if (!params) {
    return true;
  }

  if (params.q && !matchesUserSearch(user, params.q)) {
    return false;
  }

  const filters = resolveFilters(params);
  return filters.every((filter) => matchesUserFilter(user, filter.key, filter.value));
}

function resolveFieldValue(user: User, key: string) {
  return key
    .split(".")
    .filter(Boolean)
    .reduce<unknown>((value, part) => {
      if (!value || typeof value !== "object") {
        return undefined;
      }
      return (value as Record<string, unknown>)[part];
    }, user);
}

function sortUsersByQuery(users: User[], params: NormalizedUsersQueryParams | null) {
  if (!params?.sortBy) {
    return users;
  }

  const direction = params.order === "desc" ? -1 : 1;
  const sortBy = params.sortBy;

  return [...users].sort((left, right) => {
    const leftValue = resolveFieldValue(left, sortBy);
    const rightValue = resolveFieldValue(right, sortBy);

    if (typeof leftValue === "number" && typeof rightValue === "number") {
      return (leftValue - rightValue) * direction;
    }

    return (
      String(leftValue ?? "").localeCompare(String(rightValue ?? ""), undefined, {
        sensitivity: "base"
      }) * direction
    );
  });
}

function updateListCaches(
  queryClient: ReturnType<typeof useQueryClient>,
  updater: (
    currentData: UsersResponse,
    params: NormalizedUsersQueryParams | null
  ) => UsersResponse
) {
  const entries = queryClient.getQueriesData<UsersResponse>({
    queryKey: usersQueryKeys.lists()
  });

  for (const [queryKey, currentData] of entries) {
    if (!currentData) {
      continue;
    }

    const params = getListParamsFromQueryKey(queryKey);
    const nextData = updater(currentData, params);

    queryClient.setQueryData(queryKey, nextData);
  }
}

export function useUsersMutations() {
  const queryClient = useQueryClient();

  const addUserMutation = useMutation({
    mutationFn: (payload: CreateUserPayload) => addUser(payload),
    onSuccess: (createdUser) => {
      queryClient.setQueryData(usersQueryKeys.detail(createdUser.id), createdUser);

      updateListCaches(queryClient, (currentData, params) => {
        if (!doesUserMatchQuery(createdUser, params)) {
          return currentData;
        }

        const nextTotal = currentData.total + 1;
        if (currentData.skip > 0) {
          return {
            ...currentData,
            total: nextTotal
          };
        }

        const sorted = sortUsersByQuery([createdUser, ...currentData.users], params);
        const nextLimit = Math.max(1, currentData.limit || sorted.length);

        return {
          ...currentData,
          users: sorted.slice(0, nextLimit),
          total: nextTotal
        };
      });

      void queryClient.invalidateQueries({
        queryKey: usersQueryKeys.lists(),
        refetchType: "none"
      });

      toast.success("User added successfully.");
    }
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ userId, payload, method }: UpdateUserMutationInput) =>
      updateUser(userId, payload, { method }),
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(usersQueryKeys.detail(updatedUser.id), updatedUser);

      updateListCaches(queryClient, (currentData) => {
        const hasUser = currentData.users.some((user) => user.id === updatedUser.id);
        if (!hasUser) {
          return currentData;
        }

        return {
          ...currentData,
          users: currentData.users.map((user) =>
            user.id === updatedUser.id ? { ...user, ...updatedUser } : user
          )
        };
      });

      void queryClient.invalidateQueries({
        queryKey: usersQueryKeys.lists(),
        refetchType: "none"
      });

      void queryClient.invalidateQueries({
        queryKey: usersQueryKeys.detail(updatedUser.id),
        refetchType: "none"
      });

      toast.success("User updated successfully.");
    }
  });

  const deleteUserMutation = useMutation({
    mutationFn: (userId: number) => deleteUser(userId),
    onSuccess: (deletedUser) => {
      updateListCaches(queryClient, (currentData) => {
        const exists = currentData.users.some((user) => user.id === deletedUser.id);
        if (!exists) {
          return currentData;
        }

        return {
          ...currentData,
          users: currentData.users.filter((user) => user.id !== deletedUser.id),
          total: Math.max(0, currentData.total - 1)
        };
      });

      queryClient.removeQueries({
        queryKey: usersQueryKeys.detail(deletedUser.id)
      });

      void queryClient.invalidateQueries({
        queryKey: usersQueryKeys.lists(),
        refetchType: "none"
      });

      toast.success("User deleted successfully.");
    }
  });

  return {
    addUserMutation,
    updateUserMutation,
    deleteUserMutation
  };
}

