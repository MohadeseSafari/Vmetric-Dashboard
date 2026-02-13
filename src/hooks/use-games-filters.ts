"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_GAMES_ORDERING,
  DEFAULT_GAMES_PAGE,
  DEFAULT_GAMES_PAGE_SIZE,
  GAMES_PAGE_SIZE_OPTIONS,
  type RawgOrdering,
  type RawgViewMode
} from "@/types/games/rawg";

type FilterParamKey = "q" | "genre" | "platform" | "ordering" | "page" | "pageSize";

type UpdateFilterParams = Partial<
  Record<FilterParamKey, string | number | string[] | null | undefined>
>;

type UpdateUrlOptions = {
  replace?: boolean;
};

type UseGamesFiltersOptions = {
  debounceMs?: number;
};

const ALLOWED_PAGE_SIZES = new Set<number>(GAMES_PAGE_SIZE_OPTIONS);
const ALLOWED_ORDERING = new Set<RawgOrdering>([
  "-rating",
  "rating",
  "-released",
  "released",
  "name",
  "-name",
  "-metacritic",
  "metacritic"
]);

function parsePage(value: string | null) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return DEFAULT_GAMES_PAGE;
  }
  return parsed;
}

function parsePageSize(value: string | null) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || !ALLOWED_PAGE_SIZES.has(parsed)) {
    return DEFAULT_GAMES_PAGE_SIZE;
  }
  return parsed;
}

function parseIds(value: string | null) {
  if (!value) {
    return [] as string[];
  }

  const ids = value
    .split(",")
    .map((token) => token.trim())
    .filter((token) => /^\d+$/.test(token));

  return [...new Set(ids)];
}

function parseOrdering(value: string | null): RawgOrdering {
  if (value && ALLOWED_ORDERING.has(value as RawgOrdering)) {
    return value as RawgOrdering;
  }

  return DEFAULT_GAMES_ORDERING;
}

export function useGamesFilters(options?: UseGamesFiltersOptions) {
  const debounceMs = options?.debounceMs ?? 350;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();

  const filters = useMemo(() => {
    const params = new URLSearchParams(searchParamsString);

    return {
      q: params.get("q")?.trim() || "",
      genre: parseIds(params.get("genre")),
      platform: parseIds(params.get("platform")),
      ordering: parseOrdering(params.get("ordering")),
      page: parsePage(params.get("page")),
      pageSize: parsePageSize(params.get("pageSize"))
    };
  }, [searchParamsString]);

  const [searchInput, setSearchInput] = useState(filters.q);
  const [viewMode, setViewMode] = useState<RawgViewMode>("table");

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

        if (Array.isArray(value)) {
          const normalized = value
            .map((item) => item.trim())
            .filter((item) => /^\d+$/.test(item));

          if (normalized.length === 0) {
            next.delete(key);
            continue;
          }

          next.set(key, [...new Set(normalized)].join(","));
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
          page: DEFAULT_GAMES_PAGE
        },
        { replace: true }
      );
    }, debounceMs);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [debounceMs, filters.q, searchInput, updateUrl]);

  const setGenres = useCallback(
    (values: string[]) => {
      updateUrl({
        genre: values,
        page: DEFAULT_GAMES_PAGE
      });
    },
    [updateUrl]
  );

  const setPlatforms = useCallback(
    (values: string[]) => {
      updateUrl({
        platform: values,
        page: DEFAULT_GAMES_PAGE
      });
    },
    [updateUrl]
  );

  const setOrdering = useCallback(
    (ordering: RawgOrdering) => {
      updateUrl({
        ordering: ordering === DEFAULT_GAMES_ORDERING ? null : ordering,
        page: DEFAULT_GAMES_PAGE
      });
    },
    [updateUrl]
  );

  const setPage = useCallback(
    (page: number, options?: UpdateUrlOptions) => {
      updateUrl(
        {
          page: Math.max(1, Math.floor(page))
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
        : DEFAULT_GAMES_PAGE_SIZE;

      updateUrl({
        pageSize: resolvedPageSize,
        page: DEFAULT_GAMES_PAGE
      });
    },
    [updateUrl]
  );

  const clearAll = useCallback(() => {
    setSearchInput("");
    updateUrl({
      q: null,
      genre: null,
      platform: null,
      ordering: null,
      page: null,
      pageSize: null
    });
  }, [updateUrl]);

  const hasActiveFilters = useMemo(() => {
    return Boolean(
      filters.q ||
        filters.genre.length > 0 ||
        filters.platform.length > 0 ||
        filters.ordering !== DEFAULT_GAMES_ORDERING ||
        filters.page !== DEFAULT_GAMES_PAGE ||
        filters.pageSize !== DEFAULT_GAMES_PAGE_SIZE
    );
  }, [
    filters.genre.length,
    filters.ordering,
    filters.page,
    filters.pageSize,
    filters.platform.length,
    filters.q
  ]);

  return {
    filters,
    searchInput,
    setSearchInput,
    setGenres,
    setPlatforms,
    setOrdering,
    setPage,
    setPageSize,
    viewMode,
    setViewMode,
    clearAll,
    hasActiveFilters
  };
}

