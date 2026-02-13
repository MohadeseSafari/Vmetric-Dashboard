"use client";

import { RefreshCcw } from "lucide-react";
import { useEffect, useMemo } from "react";
import { Badge } from "@/src/components/ui/badge/badge";
import { Button } from "@/src/components/ui/button/button";
import Pagination from "@/src/components/ui/pagination/pagination";
import { useCategoriesQuery } from "@/hooks/use-categories-query";
import { useProductsFilters } from "@/hooks/use-products-filters";
import { useProductsQuery } from "@/hooks/use-products-query";
import ProductsGrid from "./products-grid";
import {
  ProductsEmptyState,
  ProductsErrorState,
  ProductsFiltersSkeleton,
  ProductsGridSkeleton,
  ProductsTableSkeleton
} from "./products-states";
import ProductsTable from "./products-table";
import ProductsToolbar from "./products-toolbar";

export default function ProductsPageClient() {
  const {
    filters,
    searchInput,
    setSearchInput,
    setCategory,
    setSort,
    setPage,
    setPageSize,
    setView,
    clearAll,
    hasActiveFilters
  } = useProductsFilters();

  const categoriesQuery = useCategoriesQuery({
    meta: {
      toastError: false
    }
  });

  const productsQuery = useProductsQuery(filters, {
    meta: {
      toastError: false
    }
  });

  const products = productsQuery.data?.products ?? [];
  const total = productsQuery.data?.total ?? 0;
  const isInitialLoading = productsQuery.isLoading && !productsQuery.data;
  const isInitialError = productsQuery.isError && !productsQuery.data;

  useEffect(() => {
    if (!productsQuery.data) {
      return;
    }

    const maxPage = Math.max(1, Math.ceil(productsQuery.data.total / filters.pageSize));
    if (filters.page > maxPage) {
      setPage(maxPage, { replace: true });
    }
  }, [filters.page, filters.pageSize, productsQuery.data, setPage]);

  const activeDataSourceNote = useMemo(() => {
    if (productsQuery.data?.source !== "search-category-client") {
      return null;
    }

    return "DummyJSON does not support combined search + category filtering server-side. This page applies category filtering and pagination client-side for that scenario.";
  }, [productsQuery.data?.source]);

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Products</h2>
          <p className="text-sm text-neutral-500">
            Premium admin catalog view with URL-driven filters, sort, pagination, and display mode.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="secondary">{total} total</Badge>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => productsQuery.refetch()}
            loading={productsQuery.isFetching}
            leftIcon={<RefreshCcw className="h-4 w-4" />}
          >
            Refresh
          </Button>
        </div>
      </header>

      <div className="sticky top-[4.5rem] z-20 -mx-1 px-1 pb-0.5 pt-1 backdrop-blur-sm">
        {isInitialLoading && categoriesQuery.isLoading ? (
          <ProductsFiltersSkeleton />
        ) : (
          <ProductsToolbar
            className="shadow-sm"
            searchValue={searchInput}
            onSearchValueChange={setSearchInput}
            categoryValue={filters.category}
            onCategoryChange={setCategory}
            categories={categoriesQuery.data ?? []}
            isCategoriesLoading={categoriesQuery.isLoading}
            sortBy={filters.sortBy}
            order={filters.order}
            onSortChange={setSort}
            viewMode={filters.view}
            onViewModeChange={setView}
            onClearFilters={clearAll}
            showClearFilters={hasActiveFilters}
          />
        )}
      </div>

      {categoriesQuery.isError ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          Categories failed to load. Search and pagination are still available.
        </p>
      ) : null}

      {activeDataSourceNote ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          {activeDataSourceNote}
        </p>
      ) : null}

      {productsQuery.isFetching && !isInitialLoading ? (
        <p className="text-xs text-neutral-500">Updating results...</p>
      ) : null}

      {isInitialLoading ? (
        filters.view === "table" ? <ProductsTableSkeleton /> : <ProductsGridSkeleton />
      ) : null}

      {isInitialError ? (
        <ProductsErrorState
          message={productsQuery.error instanceof Error ? productsQuery.error.message : undefined}
          onRetry={() => productsQuery.refetch()}
        />
      ) : null}

      {!isInitialLoading && !isInitialError ? (
        total === 0 ? (
          <ProductsEmptyState onClearFilters={clearAll} />
        ) : (
          <>
            {filters.view === "table" ? (
              <ProductsTable
                products={products}
                sortBy={filters.sortBy}
                order={filters.order}
                onSortChange={setSort}
              />
            ) : (
              <ProductsGrid products={products} />
            )}

            <Pagination
              page={filters.page}
              pageSize={filters.pageSize}
              total={total}
              layout="table"
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
              disabled={productsQuery.isFetching}
            />
          </>
        )
      ) : null}
    </section>
  );
}


