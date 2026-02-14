"use client";

import { Plus, Search } from "lucide-react";
import { useMemo } from "react";
import AdvancedSelect, { type AdvancedSelectItem } from "@/src/components/ui/advanced-select/advanced-select";
import { Button } from "@/src/components/ui/button/button";
import { Input } from "@/src/components/ui/input/input";
import type { SortOrder, UserFilterKey, UsersSortBy } from "@/types/users";

type FilterOption = {
  label: string;
  value: UserFilterKey;
};

type FilterValueOption = {
  label: string;
  value: string;
};

export const USERS_FILTER_OPTIONS: FilterOption[] = [
  { label: "Gender", value: "gender" },
  { label: "Role", value: "role" },
  { label: "Blood Group", value: "bloodGroup" },
];

export const USERS_FILTER_VALUE_OPTIONS: Record<string, FilterValueOption[]> = {
  gender: [
    { label: "Female", value: "female" },
    { label: "Male", value: "male" },
  ],
  role: [
    { label: "Admin", value: "admin" },
    { label: "Moderator", value: "moderator" },
    { label: "User", value: "user" },
  ],
  bloodGroup: [
    { label: "A+", value: "A+" },
    { label: "A-", value: "A-" },
    { label: "B+", value: "B+" },
    { label: "B-", value: "B-" },
    { label: "AB+", value: "AB+" },
    { label: "AB-", value: "AB-" },
    { label: "O+", value: "O+" },
    { label: "O-", value: "O-" },
  ],
};

const FILTER_KEY_ALL_VALUE = "__all_filter_key__";
const FILTER_VALUE_ALL_VALUE = "__all_filter_value__";

type SortSelectValue = "default" | "firstName:asc" | "firstName:desc" | "age:asc" | "age:desc";

const USERS_SORT_OPTIONS: AdvancedSelectItem[] = [
  { label: "Relevance", value: "default" },
  { label: "First Name (A-Z)", value: "firstName:asc" },
  { label: "First Name (Z-A)", value: "firstName:desc" },
  { label: "Age (Youngest first)", value: "age:asc" },
  { label: "Age (Oldest first)", value: "age:desc" },
];

type UsersToolbarProps = {
  searchValue: string;
  onSearchValueChange: (value: string) => void;
  filterKey?: UserFilterKey;
  filterValue?: string;
  onFilterKeyChange: (key: UserFilterKey | null) => void;
  onFilterValueChange: (value: string | null) => void;
  sortBy?: UsersSortBy;
  order?: SortOrder;
  onSortChange: (sortBy?: UsersSortBy, order?: SortOrder) => void;
  onClearFilters: () => void;
  onAddUser: () => void;
  disableClear?: boolean;
};

function toSortSelectValue(sortBy?: UsersSortBy, order?: SortOrder): SortSelectValue {
  if (!sortBy) {
    return "default";
  }

  if (sortBy === "firstName") {
    return order === "desc" ? "firstName:desc" : "firstName:asc";
  }

  if (sortBy === "age") {
    return order === "desc" ? "age:desc" : "age:asc";
  }

  return "default";
}

function parseSortSelectValue(value: SortSelectValue): {
  sortBy?: UsersSortBy;
  order?: SortOrder;
} {
  if (value === "default") {
    return {};
  }

  const [sortBy, order] = value.split(":") as [UsersSortBy, SortOrder];
  return { sortBy, order };
}

function resolveSingleValue(value: string | string[]): string {
  return Array.isArray(value) ? (value[0] ?? "") : value;
}

export default function UsersToolbar({
  searchValue,
  onSearchValueChange,
  filterKey,
  filterValue,
  onFilterKeyChange,
  onFilterValueChange,
  sortBy,
  order,
  onSortChange,
  onClearFilters,
  onAddUser,
  disableClear = false,
}: UsersToolbarProps) {
  const sortValue = toSortSelectValue(sortBy, order);
  const filterValueOptions = filterKey ? (USERS_FILTER_VALUE_OPTIONS[filterKey] ?? []) : [];

  const filterKeyItems = useMemo<AdvancedSelectItem[]>(
    () => [
      { label: "All", value: FILTER_KEY_ALL_VALUE },
      ...USERS_FILTER_OPTIONS.map((option) => ({
        label: option.label,
        value: option.value,
      })),
    ],
    []
  );

  const filterValueItems = useMemo<AdvancedSelectItem[]>(() => {
    if (!filterKey) {
      return [
        {
          label: "Select key first",
          value: FILTER_VALUE_ALL_VALUE,
          disabled: true,
        },
      ];
    }

    return [
      { label: "All", value: FILTER_VALUE_ALL_VALUE },
      ...filterValueOptions.map((option) => ({
        label: option.label,
        value: option.value,
      })),
    ];
  }, [filterKey, filterValueOptions]);

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <div className="grid gap-4 xl:grid-cols-[minmax(260px,1fr)_160px_160px_200px_auto_auto] xl:items-end">
        <Input
          value={searchValue}
          onChange={(event) => onSearchValueChange(event.target.value)}
          placeholder="Search users..."
          size="md"
          startAdornment={<Search className="h-4 w-4" />}
          containerProps={{ className: "w-full" }}
        />

        <AdvancedSelect
          label="Filter key"
          value={filterKey ?? FILTER_KEY_ALL_VALUE}
          onChange={(nextValue) => {
            const resolvedValue = resolveSingleValue(nextValue);
            onFilterKeyChange(resolvedValue === FILTER_KEY_ALL_VALUE ? null : (resolvedValue as UserFilterKey));
          }}
          items={filterKeyItems}
          searchable={false}
        />

        <AdvancedSelect
          label="Filter value"
          value={filterKey ? (filterValue ?? FILTER_VALUE_ALL_VALUE) : FILTER_VALUE_ALL_VALUE}
          onChange={(nextValue) => {
            const resolvedValue = resolveSingleValue(nextValue);
            onFilterValueChange(resolvedValue === FILTER_VALUE_ALL_VALUE ? null : resolvedValue);
          }}
          disabled={!filterKey}
          items={filterValueItems}
          searchable={false}
        />

        <AdvancedSelect
          label="Sort by"
          value={sortValue}
          onChange={(nextValue) => {
            const resolvedValue = resolveSingleValue(nextValue) as SortSelectValue;
            const nextSort = parseSortSelectValue(resolvedValue);
            onSortChange(nextSort.sortBy, nextSort.order);
          }}
          items={USERS_SORT_OPTIONS}
          searchable={false}
        />

        <Button variant="secondary" size="md" onClick={onClearFilters} disabled={disableClear}>
          Clear filters
        </Button>

        <Button size="md" onClick={onAddUser} leftIcon={<Plus className="h-4 w-4" />} className="whitespace-nowrap">
          Add User
        </Button>
      </div>
    </section>
  );
}
