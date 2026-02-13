"use client";

import { useGamesFilters } from "@/hooks/use-games-filters";
import { useGamesQuery } from "@/hooks/use-games-query";
import { useGenresQuery } from "@/hooks/use-genres-query";
import { usePlatformsQuery } from "@/hooks/use-platforms-query";
import { Badge } from "@/src/components/ui/badge/badge";
import { Button } from "@/src/components/ui/button/button";
import Pagination from "@/src/components/ui/pagination/pagination";
import { GAMES_PAGE_SIZE_OPTIONS } from "@/types/games/rawg";
import { RefreshCcw } from "lucide-react";
import { useEffect } from "react";
import GamesGrid from "./games-grid";
import { GamesEmptyState, GamesErrorState, GamesFiltersSkeleton, GamesGridSkeleton, GamesTableSkeleton } from "./games-states";
import GamesTable from "./games-table";
import GamesToolbar from "./games-toolbar";

export default function GamesPageClient() {
  const {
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
    hasActiveFilters,
  } = useGamesFilters();

  const genresQuery = useGenresQuery({
    meta: {
      toastError: false,
    },
  });

  const platformsQuery = usePlatformsQuery({
    meta: {
      toastError: false,
    },
  });

  const gamesQuery = useGamesQuery(filters, {
    meta: {
      toastError: false,
    },
  });

  const games = gamesQuery.data?.results ?? [];
  const total = gamesQuery.data?.count ?? 0;
  const isInitialLoading = gamesQuery.isLoading && !gamesQuery.data;
  const isInitialError = gamesQuery.isError && !gamesQuery.data;
  const isUpdatingResults = gamesQuery.isFetching && !isInitialLoading;

  useEffect(() => {
    if (!gamesQuery.data) {
      return;
    }

    const maxPage = Math.max(1, Math.ceil(gamesQuery.data.count / filters.pageSize));
    if (filters.page > maxPage) {
      setPage(maxPage, { replace: true });
    }
  }, [filters.page, filters.pageSize, gamesQuery.data, setPage]);

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Games</h2>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="secondary">{total} total</Badge>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => gamesQuery.refetch()}
            loading={gamesQuery.isFetching}
            leftIcon={<RefreshCcw className="h-4 w-4" />}
          >
            Refresh
          </Button>
        </div>
      </header>

      <div className="sticky top-18 z-20 -mx-1 px-1 pb-0.5 pt-1 backdrop-blur-sm">
        {isInitialLoading && genresQuery.isLoading && platformsQuery.isLoading ? (
          <GamesFiltersSkeleton />
        ) : (
          <GamesToolbar
            className="shadow-sm"
            searchValue={searchInput}
            onSearchValueChange={setSearchInput}
            genreValues={filters.genre}
            onGenreValuesChange={setGenres}
            platformValues={filters.platform}
            onPlatformValuesChange={setPlatforms}
            ordering={filters.ordering}
            onOrderingChange={setOrdering}
            genres={genresQuery.data?.results ?? []}
            platforms={platformsQuery.data?.results ?? []}
            isGenresLoading={genresQuery.isLoading}
            isPlatformsLoading={platformsQuery.isLoading}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            onClearFilters={clearAll}
            showClearFilters={hasActiveFilters}
          />
        )}
      </div>

      {genresQuery.isError ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Genres could not be loaded. Search, ordering, and pagination are still available.
        </p>
      ) : null}

      {platformsQuery.isError ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Platforms could not be loaded. Other filters still work.
        </p>
      ) : null}

      {isInitialLoading ? viewMode === "table" ? <GamesTableSkeleton /> : <GamesGridSkeleton /> : null}

      {isInitialError ? (
        <GamesErrorState
          message={gamesQuery.error instanceof Error ? gamesQuery.error.message : undefined}
          onRetry={() => gamesQuery.refetch()}
        />
      ) : null}

      {!isInitialLoading && !isInitialError ? (
        total === 0 ? (
          <GamesEmptyState onClearFilters={clearAll} />
        ) : (
          <>
            <div className="relative" aria-busy={isUpdatingResults}>
              <div className={isUpdatingResults ? "pointer-events-none opacity-60 transition-opacity" : undefined}>
                {viewMode === "table" ? (
                  <GamesTable games={games} ordering={filters.ordering} onOrderingChange={setOrdering} />
                ) : (
                  <GamesGrid games={games} />
                )}
              </div>
            </div>

            <Pagination
              page={filters.page}
              pageSize={filters.pageSize}
              total={total}
              pageSizeOptions={[...GAMES_PAGE_SIZE_OPTIONS]}
              layout="table"
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
              disabled={gamesQuery.isFetching}
            />
          </>
        )
      ) : null}
    </section>
  );
}
