"use client";

import { LayoutGrid, Rows3, Search, X } from "lucide-react";
import { useMemo } from "react";
import AdvancedSelect, { type AdvancedSelectItem } from "@/src/components/ui/advanced-select/advanced-select";
import { Button } from "@/src/components/ui/button/button";
import { Input } from "@/src/components/ui/input/input";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/src/components/ui/tooltip/tooltip";
import { cn } from "@/lib/cn";
import type { Category, ProductSortBy, ProductViewMode, SortOrder } from "@/types/products";

type ProductsToolbarProps = {
  searchValue: string;
  onSearchValueChange: (value: string) => void;
  categoryValue?: string;
  onCategoryChange: (category: string | null) => void;
  categories: Category[];
  isCategoriesLoading?: boolean;
  sortBy?: ProductSortBy;
  order?: SortOrder;
  onSortChange: (sortBy?: ProductSortBy, order?: SortOrder) => void;
  viewMode: ProductViewMode;
  onViewModeChange: (viewMode: ProductViewMode) => void;
  onClearFilters: () => void;
  showClearFilters?: boolean;
  className?: string;
};

type SortSelectValue = "default" | "title:asc" | "title:desc" | "price:asc" | "price:desc";

const PRODUCT_SORT_OPTIONS: AdvancedSelectItem[] = [
  { label: "Relevance", value: "default" },
  { label: "Title (A-Z)", value: "title:asc" },
  { label: "Title (Z-A)", value: "title:desc" },
  { label: "Price (Low to High)", value: "price:asc" },
  { label: "Price (High to Low)", value: "price:desc" },
];

function toSortSelectValue(sortBy?: ProductSortBy, order?: SortOrder): SortSelectValue {
  if (!sortBy) {
    return "default";
  }

  return `${sortBy}:${order ?? "asc"}` as SortSelectValue;
}

function parseSortSelectValue(value: SortSelectValue): {
  sortBy?: ProductSortBy;
  order?: SortOrder;
} {
  if (value === "default") {
    return {};
  }

  const [sortBy, order] = value.split(":") as [ProductSortBy, SortOrder];
  return { sortBy, order };
}

function resolveSingleValue(value: string | string[]): string {
  return Array.isArray(value) ? (value[0] ?? "") : value;
}

export default function ProductsToolbar({
  searchValue,
  onSearchValueChange,
  categoryValue,
  onCategoryChange,
  categories,
  isCategoriesLoading = false,
  sortBy,
  order,
  onSortChange,
  viewMode,
  onViewModeChange,
  onClearFilters,
  showClearFilters = false,
  className,
}: ProductsToolbarProps) {
  const categoryItems = useMemo<AdvancedSelectItem[]>(() => {
    const allCategoryItem: AdvancedSelectItem = {
      value: "",
      label: "All categories",
      group: "All",
    };

    const dynamicItems = categories.map((category) => ({
      value: category.slug,
      label: category.name,
      group: category.popular ? "Popular" : category.group,
      keywords: [category.slug, category.name],
    }));

    return [allCategoryItem, ...dynamicItems];
  }, [categories]);

  const sortValue = toSortSelectValue(sortBy, order);

  return (
    <section className={cn("rounded-xl border border-border bg-card/95 p-4 shadow-sm", className)}>
      <div className="grid gap-3 xl:grid-cols-[minmax(220px,1fr)_250px_220px_auto] xl:items-end">
        <Input
          value={searchValue}
          onChange={(event) => onSearchValueChange(event.target.value)}
          placeholder="Search products..."
          size="md"
          startAdornment={<Search className="h-4 w-4" />}
          containerProps={{
            className: "w-full",
          }}
        />

        <AdvancedSelect
          label="Category"
          value={categoryValue ?? ""}
          onChange={(nextValue) => {
            const resolvedValue = Array.isArray(nextValue) ? (nextValue[0] ?? "") : nextValue;
            onCategoryChange(resolvedValue || null);
          }}
          items={categoryItems}
          placeholder={isCategoriesLoading ? "Loading categories..." : "Select category"}
          disabled={isCategoriesLoading}
          searchable
        />

        <AdvancedSelect
          label="Sort by"
          value={sortValue}
          onChange={(nextValue) => {
            const resolvedValue = resolveSingleValue(nextValue) as SortSelectValue;
            const nextSort = parseSortSelectValue(resolvedValue);
            onSortChange(nextSort.sortBy, nextSort.order);
          }}
          items={PRODUCT_SORT_OPTIONS}
          searchable={false}
        />

        <div className="flex flex-wrap items-center justify-end gap-2 xl:pb-0.5">
          <TooltipProvider delayDuration={100}>
            <div
              role="group"
              aria-label="Products view mode"
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-1"
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={viewMode === "table" ? "primary" : "secondary"}
                    size="sm"
                    className={cn("h-8 w-8 px-0", viewMode !== "table" && "border-transparent bg-transparent shadow-none")}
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
                    className={cn("h-8 w-8 px-0", viewMode !== "grid" && "border-transparent bg-transparent shadow-none")}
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
            <Button variant="secondary" size="sm" leftIcon={<X className="h-4 w-4" />} onClick={onClearFilters}>
              Clear filters
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
