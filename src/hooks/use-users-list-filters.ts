"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_USERS_PAGE,
  DEFAULT_USERS_PAGE_SIZE,
  USERS_PAGE_SIZE_OPTIONS,
  type SortOrder,
  type UserFilterKey,
  type UsersSortBy
} from "@/types/users";

type UrlParamKey =
  | "q"
  | "filterKey"
  | "filterValue"
  | "sortBy"
  | "order"
  | "page"
  | "pageSize";

type UpdateParams = Partial<Record<UrlParamKey, string | number | null | undefined>>;

type UpdateUrlOptions = {
  replace?: boolean;
};

type UseUsersListFiltersOptions = {
  debounceMs?: number;
};

const ALLOWED_PAGE_SIZES = new Set<number>(USERS_PAGE_SIZE_OPTIONS);

const ALLOWED_SORT_BY = new Set<UsersSortBy>([
  "firstName",
  "lastName",
  "age",
  "email",
  "username",
  "birthDate"
]);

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
  if (!value || !ALLOWED_SORT_BY.has(value as UsersSortBy)) {
    return undefined;
  }

  return value as UsersSortBy;
}

function parseOrder(value: string | null): SortOrder | undefined {
  if (value === "asc" || value === "desc") {
    return value;
  }
  return undefined;
}

function parseFilterKey(value: string | null): UserFilterKey | undefined {
  const trimmed = value?.trim();
  if (!trimmed) {
    return undefined;
  }

  return trimmed;
}

function parseFilterValue(value: string | null): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) {
    return undefined;
  }

  return trimmed;
}

export function useUsersListFilters(options?: UseUsersListFiltersOptions) {
  const debounceMs = options?.debounceMs ?? 400;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const paramsString = searchParams.toString();

  const filters = useMemo(() => {
    const params = new URLSearchParams(paramsString);
    const sortBy = parseSortBy(params.get("sortBy"));
    const order = parseOrder(params.get("order"));
    const filterKey = parseFilterKey(params.get("filterKey"));
    const filterValue = parseFilterValue(params.get("filterValue"));

    return {
      q: params.get("q")?.trim() || "",
      filterKey,
      filterValue: filterKey ? filterValue : undefined,
      sortBy,
      order: sortBy ? order ?? "asc" : undefined,
      page: parsePage(params.get("page")),
      pageSize: parsePageSize(params.get("pageSize"))
    };
  }, [paramsString]);

  const [searchInput, setSearchInput] = useState(filters.q);

  useEffect(() => {
    setSearchInput(filters.q);
  }, [filters.q]);

  const updateUrl = useCallback(
    (updates: UpdateParams, options?: UpdateUrlOptions) => {
      const next = new URLSearchParams(paramsString);

      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === undefined || value === "") {
          next.delete(key);
          continue;
        }
        next.set(key, String(value));
      }

      if (!next.get("filterKey")) {
        next.delete("filterValue");
      }

      if (!next.get("sortBy")) {
        next.delete("order");
      }

      const nextQuery = next.toString();
      if (nextQuery === paramsString) {
        return;
      }

      const href = nextQuery ? `${pathname}?${nextQuery}` : pathname;

      if (options?.replace) {
        router.replace(href, { scroll: false });
        return;
      }

      router.push(href, { scroll: false });
    },
    [paramsString, pathname, router]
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

  const setFilterKey = useCallback(
    (filterKey: UserFilterKey | null) => {
      updateUrl({
        filterKey: filterKey ?? null,
        filterValue: null,
        page: null
      });
    },
    [updateUrl]
  );

  const setFilterValue = useCallback(
    (filterValue: string | null) => {
      updateUrl({
        filterValue: filterValue ?? null,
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
      const normalizedPageSize = ALLOWED_PAGE_SIZES.has(pageSize)
        ? pageSize
        : DEFAULT_USERS_PAGE_SIZE;

      updateUrl({
        pageSize:
          normalizedPageSize === DEFAULT_USERS_PAGE_SIZE ? null : normalizedPageSize,
        page: null
      });
    },
    [updateUrl]
  );

  const clearAll = useCallback(() => {
    setSearchInput("");

    updateUrl({
      q: null,
      filterKey: null,
      filterValue: null,
      sortBy: null,
      order: null,
      page: null,
      pageSize: null
    });
  }, [updateUrl]);

  const hasActiveFilters = useMemo(() => {
    return Boolean(
      filters.q ||
        filters.filterKey ||
        filters.filterValue ||
        filters.sortBy ||
        filters.order ||
        filters.page !== DEFAULT_USERS_PAGE ||
        filters.pageSize !== DEFAULT_USERS_PAGE_SIZE
    );
  }, [
    filters.filterKey,
    filters.filterValue,
    filters.order,
    filters.page,
    filters.pageSize,
    filters.q,
    filters.sortBy
  ]);

  return {
    filters,
    searchInput,
    setSearchInput,
    setFilterKey,
    setFilterValue,
    setSort,
    setPage,
    setPageSize,
    clearAll,
    hasActiveFilters
  };
}
