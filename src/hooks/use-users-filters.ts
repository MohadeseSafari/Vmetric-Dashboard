"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_USERS_PAGE,
  DEFAULT_USERS_PAGE_SIZE,
  USERS_PAGE_SIZE_OPTIONS,
  type SortOrder,
  type UserGender,
  type UserRole,
  type UsersSortBy
} from "@/types/users";

type FilterParamKey =
  | "q"
  | "gender"
  | "role"
  | "sortBy"
  | "order"
  | "page"
  | "pageSize";

type UpdateFilterParams = Partial<
  Record<FilterParamKey, string | number | null | undefined>
>;

type UpdateUrlOptions = {
  replace?: boolean;
};

type UseUsersFiltersOptions = {
  debounceMs?: number;
};

const ALLOWED_PAGE_SIZES = new Set<number>(USERS_PAGE_SIZE_OPTIONS);

function parsePage(value: string | null) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return DEFAULT_USERS_PAGE;
  }
  return parsed;
}

function parsePageSize(value: string | null) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || !ALLOWED_PAGE_SIZES.has(parsed)) {
    return DEFAULT_USERS_PAGE_SIZE;
  }
  return parsed;
}

function parseSortBy(value: string | null): UsersSortBy | undefined {
  if (value === "firstName" || value === "age") {
    return value;
  }
  return undefined;
}

function parseOrder(value: string | null): SortOrder | undefined {
  if (value === "asc" || value === "desc") {
    return value;
  }
  return undefined;
}

function parseGender(value: string | null): UserGender | undefined {
  if (value === "male" || value === "female") {
    return value;
  }
  return undefined;
}

function parseRole(value: string | null): UserRole | undefined {
  if (value === "admin" || value === "moderator" || value === "user") {
    return value;
  }
  return undefined;
}

export function useUsersFilters(options?: UseUsersFiltersOptions) {
  const debounceMs = options?.debounceMs ?? 400;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();

  const filters = useMemo(() => {
    const params = new URLSearchParams(searchParamsString);
    const sortBy = parseSortBy(params.get("sortBy"));
    const order = parseOrder(params.get("order"));

    return {
      q: params.get("q")?.trim() || "",
      gender: parseGender(params.get("gender")),
      role: parseRole(params.get("role")),
      sortBy,
      order: sortBy ? order ?? "asc" : undefined,
      page: parsePage(params.get("page")),
      pageSize: parsePageSize(params.get("pageSize"))
    };
  }, [searchParamsString]);

  const [searchInput, setSearchInput] = useState(filters.q);

  useEffect(() => {
    setSearchInput(filters.q);
  }, [filters.q]);

  const updateUrl = useCallback(
    (updates: UpdateFilterParams, options?: UpdateUrlOptions) => {
      const next = new URLSearchParams(searchParamsString);

      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === undefined || value === "") {
          next.delete(key);
          continue;
        }

        next.set(key, String(value));
      }

      const currentQuery = searchParamsString;
      const nextQuery = next.toString();

      if (currentQuery === nextQuery) {
        return;
      }

      const href = nextQuery ? `${pathname}?${nextQuery}` : pathname;

      if (options?.replace) {
        router.replace(href, { scroll: false });
        return;
      }

      router.push(href, { scroll: false });
    },
    [pathname, router, searchParamsString]
  );

  useEffect(() => {
    if (searchInput === filters.q) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      updateUrl(
        {
          q: searchInput.trim() || null,
          page: null
        },
        { replace: true }
      );
    }, debounceMs);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [debounceMs, filters.q, searchInput, updateUrl]);

  const setGender = useCallback(
    (gender: UserGender | null) => {
      updateUrl({
        gender: gender ?? null,
        page: null
      });
    },
    [updateUrl]
  );

  const setRole = useCallback(
    (role: UserRole | null) => {
      updateUrl({
        role: role ?? null,
        page: null
      });
    },
    [updateUrl]
  );

  const setSort = useCallback(
    (sortBy?: UsersSortBy, order?: SortOrder) => {
      updateUrl({
        sortBy: sortBy ?? null,
        order: sortBy ? order ?? "asc" : null,
        page: null
      });
    },
    [updateUrl]
  );

  const setPage = useCallback(
    (page: number, options?: UpdateUrlOptions) => {
      const nextPage = Math.max(1, Math.floor(page));
      updateUrl(
        {
          page: nextPage === DEFAULT_USERS_PAGE ? null : nextPage
        },
        options
      );
    },
    [updateUrl]
  );

  const setPageSize = useCallback(
    (pageSize: number) => {
      const resolvedPageSize = ALLOWED_PAGE_SIZES.has(pageSize)
        ? pageSize
        : DEFAULT_USERS_PAGE_SIZE;

      updateUrl({
        pageSize: resolvedPageSize === DEFAULT_USERS_PAGE_SIZE ? null : resolvedPageSize,
        page: null
      });
    },
    [updateUrl]
  );

  const clearAll = useCallback(() => {
    setSearchInput("");

    updateUrl({
      q: null,
      gender: null,
      role: null,
      sortBy: null,
      order: null,
      page: null,
      pageSize: null
    });
  }, [updateUrl]);

  const hasActiveFilters = useMemo(() => {
    return Boolean(
      filters.q ||
        filters.gender ||
        filters.role ||
        filters.sortBy ||
        filters.order ||
        filters.page !== DEFAULT_USERS_PAGE ||
        filters.pageSize !== DEFAULT_USERS_PAGE_SIZE
    );
  }, [
    filters.gender,
    filters.order,
    filters.page,
    filters.pageSize,
    filters.q,
    filters.role,
    filters.sortBy
  ]);

  return {
    filters,
    searchInput,
    setSearchInput,
    setGender,
    setRole,
    setSort,
    setPage,
    setPageSize,
    clearAll,
    hasActiveFilters
  };
}
