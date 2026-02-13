"use client";

import { Plus, Search } from "lucide-react";
import { Button } from "@/src/components/ui/button/button";
import { Input } from "@/src/components/ui/input/input";
import { Select } from "@/src/components/ui/select/select";
import type {
  SortOrder,
  UserFilterKey,
  UsersSortBy
} from "@/types/users";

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
  { label: "Blood Group", value: "bloodGroup" }
];

export const USERS_FILTER_VALUE_OPTIONS: Record<string, FilterValueOption[]> = {
  gender: [
    { label: "Female", value: "female" },
    { label: "Male", value: "male" }
  ],
  role: [
    { label: "Admin", value: "admin" },
    { label: "Moderator", value: "moderator" },
    { label: "User", value: "user" }
  ],
  bloodGroup: [
    { label: "A+", value: "A+" },
    { label: "A-", value: "A-" },
    { label: "B+", value: "B+" },
    { label: "B-", value: "B-" },
    { label: "AB+", value: "AB+" },
    { label: "AB-", value: "AB-" },
    { label: "O+", value: "O+" },
    { label: "O-", value: "O-" }
  ]
};

type SortSelectValue =
  | "default"
  | "firstName:asc"
  | "firstName:desc"
  | "age:asc"
  | "age:desc";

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

function toSortSelectValue(
  sortBy?: UsersSortBy,
  order?: SortOrder
): SortSelectValue {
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
  disableClear = false
}: UsersToolbarProps) {
  const sortValue = toSortSelectValue(sortBy, order);
  const filterValueOptions = filterKey
    ? USERS_FILTER_VALUE_OPTIONS[filterKey] ?? []
    : [];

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

        <Select
          label="Filter key"
          size="md"
          value={filterKey ?? ""}
          onChange={(event) =>
            onFilterKeyChange((event.target.value as UserFilterKey) || null)
          }
        >
          <option value="">All</option>
          {USERS_FILTER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>

        <Select
          label="Filter value"
          size="md"
          value={filterValue ?? ""}
          onChange={(event) => onFilterValueChange(event.target.value || null)}
          isDisabled={!filterKey}
        >
          <option value="">{filterKey ? "All" : "Select key first"}</option>
          {filterValueOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>

        <Select
          label="Sort by"
          size="md"
          value={sortValue}
          onChange={(event) => {
            const nextSort = parseSortSelectValue(event.target.value as SortSelectValue);
            onSortChange(nextSort.sortBy, nextSort.order);
          }}
        >
          <option value="default">Relevance</option>
          <option value="firstName:asc">First Name (A-Z)</option>
          <option value="firstName:desc">First Name (Z-A)</option>
          <option value="age:asc">Age (Youngest first)</option>
          <option value="age:desc">Age (Oldest first)</option>
        </Select>

        <Button variant="secondary" size="md" onClick={onClearFilters} disabled={disableClear}>
          Clear filters
        </Button>

        <Button
          size="md"
          onClick={onAddUser}
          leftIcon={<Plus className="h-4 w-4" />}
          className="whitespace-nowrap"
        >
          Add User
        </Button>
      </div>
    </section>
  );
}

