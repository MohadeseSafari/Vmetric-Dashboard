"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  type ProductViewMode,
  type ProductSortBy,
  type SortOrder,
  DEFAULT_PRODUCTS_PAGE,
  DEFAULT_PRODUCTS_PAGE_SIZE,
  PRODUCTS_PAGE_SIZE_OPTIONS
} from "@/types/products";

type FilterParamKey =
  | "q"
  | "category"
  | "sortBy"
  | "order"
  | "page"
  | "pageSize"
  | "view";

type UpdateFilterParams = Partial<
  Record<FilterParamKey, string | number | null | undefined>
>;

type UpdateUrlOptions = {
  replace?: boolean;
};

type UseProductsFiltersOptions = {
  debounceMs?: number;
};

const ALLOWED_PAGE_SIZES = new Set<number>(PRODUCTS_PAGE_SIZE_OPTIONS);

function parsePage(value: string | null) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return DEFAULT_PRODUCTS_PAGE;
  }
  return parsed;
}

function parsePageSize(value: string | null) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || !ALLOWED_PAGE_SIZES.has(parsed)) {
    return DEFAULT_PRODUCTS_PAGE_SIZE;
  }
  return parsed;
}

function parseSortBy(value: string | null): ProductSortBy | undefined {
  if (value === "title" || value === "price") {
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

function parseView(value: string | null): ProductViewMode {
  if (value === "grid") {
    return "grid";
  }

  return "table";
}

export function useProductsFilters(options?: UseProductsFiltersOptions) {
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
      category: params.get("category")?.trim() || "",
      sortBy,
      order: sortBy ? order ?? "asc" : undefined,
      page: parsePage(params.get("page")),
      pageSize: parsePageSize(params.get("pageSize")),
      view: parseView(params.get("view"))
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
          page: DEFAULT_PRODUCTS_PAGE
        },
        { replace: true }
      );
    }, debounceMs);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [debounceMs, filters.q, searchInput, updateUrl]);

  const setCategory = useCallback(
    (value: string | null) => {
      updateUrl({
        category: value?.trim() || null,
        page: DEFAULT_PRODUCTS_PAGE
      });
    },
    [updateUrl]
  );

  const setSort = useCallback(
    (sortBy?: ProductSortBy, order?: SortOrder) => {
      updateUrl({
        sortBy: sortBy ?? null,
        order: sortBy ? order ?? "asc" : null,
        page: DEFAULT_PRODUCTS_PAGE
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
        : DEFAULT_PRODUCTS_PAGE_SIZE;

      updateUrl({
        pageSize: resolvedPageSize,
        page: DEFAULT_PRODUCTS_PAGE
      });
    },
    [updateUrl]
  );

  const setView = useCallback(
    (view: ProductViewMode) => {
      updateUrl({
        view: view === "table" ? null : view
      });
    },
    [updateUrl]
  );

  const clearAll = useCallback(() => {
    setSearchInput("");
    updateUrl({
      q: null,
      category: null,
      sortBy: null,
      order: null,
      page: null,
      pageSize: null
    });
  }, [updateUrl]);

  const hasActiveFilters = useMemo(() => {
    return Boolean(
      filters.q ||
        filters.category ||
        filters.sortBy ||
        filters.order ||
        filters.page !== DEFAULT_PRODUCTS_PAGE ||
        filters.pageSize !== DEFAULT_PRODUCTS_PAGE_SIZE
    );
  }, [
    filters.category,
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
    setCategory,
    setSort,
    setPage,
    setPageSize,
    setView,
    clearAll,
    reset: clearAll,
    hasActiveFilters
  };
}
