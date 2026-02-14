"use client";

import { Search } from "lucide-react";
import { useMemo } from "react";
import { Button } from "@/src/components/ui/button/button";
import { Input } from "@/src/components/ui/input/input";
import type { Category, ProductSortBy, SortOrder } from "@/types/products";
import AdvancedSelect, { type AdvancedSelectItem } from "@/src/components/ui/advanced-select/advanced-select";

type ProductsFiltersBarProps = {
  searchValue: string;
  onSearchValueChange: (value: string) => void;
  categoryValue?: string;
  onCategoryChange: (category: string | null) => void;
  categories: Category[];
  isCategoriesLoading?: boolean;
  sortBy?: ProductSortBy;
  order?: SortOrder;
  onSortChange: (sortBy?: ProductSortBy, order?: SortOrder) => void;
  onClearFilters: () => void;
  disableClear?: boolean;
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

export default function ProductsFiltersBar({
  searchValue,
  onSearchValueChange,
  categoryValue,
  onCategoryChange,
  categories,
  isCategoriesLoading = false,
  sortBy,
  order,
  onSortChange,
  onClearFilters,
  disableClear = false,
}: ProductsFiltersBarProps) {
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
    <section className="rounded-xl border border-border bg-card p-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(240px,1fr)_260px_200px_auto] lg:items-end">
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

        <Button variant="secondary" size="md" onClick={onClearFilters} disabled={disableClear}>
          Clear filters
        </Button>
      </div>
    </section>
  );
}
