"use client";

import { LayoutGrid, Rows3, Search, X } from "lucide-react";
import { useMemo } from "react";
import AdvancedSelect, { type AdvancedSelectItem } from "@/src/components/ui/advanced-select/advanced-select";
import { Button } from "@/src/components/ui/button/button";
import { Input } from "@/src/components/ui/input/input";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/src/components/ui/tooltip/tooltip";
import { cn } from "@/lib/cn";
import type {
  RawgGenre,
  RawgOrdering,
  RawgPlatformParent,
  RawgViewMode
} from "@/types/games/rawg";

type GamesToolbarProps = {
  searchValue: string;
  onSearchValueChange: (value: string) => void;
  genreValues: string[];
  onGenreValuesChange: (values: string[]) => void;
  platformValues: string[];
  onPlatformValuesChange: (values: string[]) => void;
  ordering: RawgOrdering;
  onOrderingChange: (ordering: RawgOrdering) => void;
  genres: RawgGenre[];
  platforms: RawgPlatformParent[];
  isGenresLoading?: boolean;
  isPlatformsLoading?: boolean;
  viewMode: RawgViewMode;
  onViewModeChange: (value: RawgViewMode) => void;
  onClearFilters: () => void;
  showClearFilters?: boolean;
  className?: string;
};

const POPULAR_GENRE_IDS = new Set([4, 51, 3, 5, 10, 14]);
const POPULAR_PLATFORM_IDS = new Set([4, 187, 1, 18, 16, 7]);

const ORDERING_OPTIONS: Array<{
  value: RawgOrdering;
  label: string;
}> = [
  { value: "-rating", label: "Rating (High to Low)" },
  { value: "rating", label: "Rating (Low to High)" },
  { value: "-released", label: "Released (Newest)" },
  { value: "released", label: "Released (Oldest)" },
  { value: "name", label: "Name (A-Z)" },
  { value: "-name", label: "Name (Z-A)" },
  { value: "-metacritic", label: "Metacritic (High to Low)" },
  { value: "metacritic", label: "Metacritic (Low to High)" }
];

function toAlphabeticalGroup(label: string) {
  const firstLetter = label.trim().charAt(0).toUpperCase();
  return /^[A-Z]$/.test(firstLetter) ? firstLetter : "Other";
}

function toMultiSelectValue(value: string | string[]) {
  return Array.isArray(value) ? value : value ? [value] : [];
}

export default function GamesToolbar({
  searchValue,
  onSearchValueChange,
  genreValues,
  onGenreValuesChange,
  platformValues,
  onPlatformValuesChange,
  ordering,
  onOrderingChange,
  genres,
  platforms,
  isGenresLoading = false,
  isPlatformsLoading = false,
  viewMode,
  onViewModeChange,
  onClearFilters,
  showClearFilters = false,
  className
}: GamesToolbarProps) {
  const genreItems = useMemo<AdvancedSelectItem[]>(() => {
    return genres
      .map((genre) => ({
        value: String(genre.id),
        label: genre.name,
        group: POPULAR_GENRE_IDS.has(genre.id)
          ? "Popular"
          : `All genres - ${toAlphabeticalGroup(genre.name)}`,
        keywords: [genre.slug, genre.name]
      }))
      .sort((left, right) => left.label.localeCompare(right.label));
  }, [genres]);

  const platformItems = useMemo<AdvancedSelectItem[]>(() => {
    return platforms
      .flatMap((platformGroup) =>
        (platformGroup.platforms ?? []).map((platform) => ({
          value: String(platform.id),
          label: platform.name,
          group: POPULAR_PLATFORM_IDS.has(platform.id) ? "Popular" : platformGroup.name,
          keywords: [platform.slug, platform.name, platformGroup.name]
        }))
      )
      .sort((left, right) => left.label.localeCompare(right.label));
  }, [platforms]);

  return (
    <section className={cn("rounded-xl border border-border bg-card/95 p-4 shadow-sm", className)}>
      <div className="grid gap-3 2xl:grid-cols-[minmax(260px,1fr)_260px_260px_240px_auto] 2xl:items-end">
        <Input
          value={searchValue}
          onChange={(event) => onSearchValueChange(event.target.value)}
          placeholder="Search games..."
          size="md"
          startAdornment={<Search className="h-4 w-4" />}
          containerProps={{
            className: "w-full"
          }}
        />

        <AdvancedSelect
          label="Genres"
          value={genreValues}
          onChange={(value) => onGenreValuesChange(toMultiSelectValue(value))}
          items={genreItems}
          placeholder={isGenresLoading ? "Loading genres..." : "Select genres"}
          disabled={isGenresLoading}
          searchable
          multiple
          virtualizationThreshold={18}
          maxPanelHeight={320}
        />

        <AdvancedSelect
          label="Platforms"
          value={platformValues}
          onChange={(value) => onPlatformValuesChange(toMultiSelectValue(value))}
          items={platformItems}
          placeholder={isPlatformsLoading ? "Loading platforms..." : "Select platforms"}
          disabled={isPlatformsLoading}
          searchable
          multiple
          virtualizationThreshold={20}
          maxPanelHeight={320}
        />

        <AdvancedSelect
          label="Sort by"
          value={ordering}
          onChange={(nextValue) => {
            const resolvedValue = Array.isArray(nextValue) ? nextValue[0] ?? "" : nextValue;
            if (!resolvedValue) {
              return;
            }

            onOrderingChange(resolvedValue as RawgOrdering);
          }}
          items={ORDERING_OPTIONS}
          searchable={false}
        />

        <div className="flex flex-wrap items-center justify-end gap-2 2xl:pb-0.5">
          <TooltipProvider delayDuration={100}>
            <div
              role="group"
              aria-label="Games view mode"
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-1"
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={viewMode === "table" ? "primary" : "secondary"}
                    size="sm"
                    className={cn(
                      "h-8 w-8 px-0",
                      viewMode !== "table" && "border-transparent bg-transparent shadow-none"
                    )}
                    aria-label="Table view"
                    aria-pressed={viewMode === "table"}
                    onClick={() => onViewModeChange("table")}
                  >
                    <Rows3 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Table view</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={viewMode === "grid" ? "primary" : "secondary"}
                    size="sm"
                    className={cn(
                      "h-8 w-8 px-0",
                      viewMode !== "grid" && "border-transparent bg-transparent shadow-none"
                    )}
                    aria-label="Grid view"
                    aria-pressed={viewMode === "grid"}
                    onClick={() => onViewModeChange("grid")}
                  >
                    <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Grid view</TooltipContent>
              </Tooltip>
            </div>
          </TooltipProvider>

          {showClearFilters ? (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<X className="h-4 w-4" />}
              onClick={onClearFilters}
            >
              Clear filters
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  );
}


