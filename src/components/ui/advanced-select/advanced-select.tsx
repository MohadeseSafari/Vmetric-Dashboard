"use client";

import { Listbox, Transition } from "@headlessui/react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import {
  Fragment,
  type MouseEvent,
  type ReactNode,
  useMemo,
  useState
} from "react";
import { cn } from "@/lib/cn";
import VirtualList, { type VirtualListRow } from "../virtual-list/virtual-list";
import type { AdvancedSelectItem, AdvancedSelectProps, GroupedItems } from "./types";

export type { AdvancedSelectItem } from "./types";

const GROUP_ROW_HEIGHT = 28;
const OPTION_ROW_HEIGHT = 40;

function includesTerm(item: AdvancedSelectItem, term: string) {
  const normalizedTerm = term.toLowerCase();

  if (item.label.toLowerCase().includes(normalizedTerm)) {
    return true;
  }

  if (item.value.toLowerCase().includes(normalizedTerm)) {
    return true;
  }

  return (
    item.keywords?.some((keyword) =>
      keyword.toLowerCase().includes(normalizedTerm)
    ) ?? false
  );
}

function buildTriggerLabel(args: {
  multiple: boolean;
  selectedCount: number;
  selectedItemLabel?: string;
  placeholder: string;
}) {
  if (args.multiple) {
    if (args.selectedCount === 0) {
      return args.placeholder;
    }
    return `${args.selectedCount} selected`;
  }

  return args.selectedItemLabel || args.placeholder;
}

export default function AdvancedSelect({
  label,
  placeholder = "Select an option",
  value,
  onChange,
  items,
  multiple = false,
  disabled = false,
  searchable = true,
  searchPlaceholder = "Search options...",
  emptyText = "No options found.",
  maxPanelHeight = 320,
  virtualizationThreshold = 30,
  className,
  triggerClassName
}: AdvancedSelectProps) {
  const [query, setQuery] = useState("");

  const selectedValues = useMemo<string[]>(() => {
    if (multiple) {
      if (Array.isArray(value)) {
        return value;
      }
      return value ? [value] : [];
    }

    if (Array.isArray(value)) {
      return value.slice(0, 1);
    }

    return value ? [value] : [];
  }, [multiple, value]);

  const selectedValueSet = useMemo(
    () => new Set(selectedValues),
    [selectedValues]
  );

  const selectedSingleValue = selectedValues[0] ?? "";
  const selectedSingleItem = items.find((item) => item.value === selectedSingleValue);
  const selectedCount = selectedValues.length;

  const filteredItems = useMemo(() => {
    if (!query.trim()) {
      return items;
    }

    return items.filter((item) => includesTerm(item, query.trim()));
  }, [items, query]);

  const groupedItems = useMemo<GroupedItems[]>(() => {
    const groupedMap = new Map<string, AdvancedSelectItem[]>();

    for (const item of filteredItems) {
      const groupLabel = item.group?.trim() || "Options";
      const groupBucket = groupedMap.get(groupLabel);

      if (groupBucket) {
        groupBucket.push(item);
      } else {
        groupedMap.set(groupLabel, [item]);
      }
    }

    return Array.from(groupedMap.entries()).map(([groupLabel, groupItems]) => ({
      label: groupLabel,
      items: groupItems
    }));
  }, [filteredItems]);

  const selectableValues = useMemo(
    () => filteredItems.filter((item) => !item.disabled).map((item) => item.value),
    [filteredItems]
  );

  const allSelectableSelected =
    selectableValues.length > 0 &&
    selectableValues.every((optionValue) => selectedValueSet.has(optionValue));

  const renderOption = useMemo(() => {
    return (item: AdvancedSelectItem): ReactNode => (
      <Listbox.Option
        key={item.value}
        value={item.value}
        disabled={item.disabled}
        className={({ active, selected }) =>
          cn(
            "relative cursor-default select-none rounded-md px-3 py-2 text-sm transition-colors duration-150",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            active && "bg-accent text-foreground",
            selected && "font-medium text-foreground",
            item.disabled && "cursor-not-allowed opacity-50"
          )
        }
      >
        {({ selected }) => (
          <div className="flex items-center justify-between gap-3">
            <span className="truncate">{item.label}</span>
            {selected ? <Check className="h-4 w-4 text-primary-600" /> : null}
          </div>
        )}
      </Listbox.Option>
    );
  }, []);

  const virtualRows = useMemo<VirtualListRow[]>(() => {
    return groupedItems.flatMap((group) => [
      {
        key: `group-${group.label}`,
        size: GROUP_ROW_HEIGHT,
        content: (
          <p className="px-2 py-1 text-xs font-semibold uppercase tracking-wide text-neutral-500">
            {group.label}
          </p>
        )
      },
      ...group.items.map((item) => ({
        key: `option-${item.value}`,
        size: OPTION_ROW_HEIGHT,
        content: renderOption(item)
      }))
    ]);
  }, [groupedItems, renderOption]);

  const totalVirtualHeight = virtualRows.reduce(
    (height, row) => height + (row.size ?? OPTION_ROW_HEIGHT),
    0
  );
  const shouldVirtualize = filteredItems.length >= virtualizationThreshold;
  const virtualListHeight = Math.min(maxPanelHeight, totalVirtualHeight);

  const triggerLabel = buildTriggerLabel({
    multiple,
    selectedCount,
    selectedItemLabel: selectedSingleItem?.label,
    placeholder
  });

  const handleChange = (nextValue: string | string[]) => {
    if (multiple) {
      onChange(Array.isArray(nextValue) ? nextValue : [nextValue]);
      return;
    }

    onChange(Array.isArray(nextValue) ? nextValue[0] ?? "" : nextValue);
  };

  const handleSelectAll = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (!multiple) {
      return;
    }

    const mergedValues = Array.from(
      new Set([...selectedValues, ...selectableValues])
    );
    onChange(mergedValues);
  };

  const handleSelectNone = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (!multiple) {
      return;
    }

    onChange([]);
  };

  return (
    <div className={cn("grid gap-1.5", className)}>
      {label ? (
        <label className="text-sm font-medium text-foreground">{label}</label>
      ) : null}

      <Listbox
        value={(multiple ? selectedValues : selectedSingleValue) as never}
        onChange={handleChange as (value: never) => void}
        multiple={multiple}
        disabled={disabled}
      >
        {({ open }) => (
          <div className="relative">
            <Listbox.Button
              className={cn(
                "flex h-10 w-full items-center justify-between rounded-lg border border-border bg-background px-3 text-left text-sm text-foreground shadow-sm transition-colors duration-200",
                "hover:border-ring/60 hover:bg-accent/40",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                disabled && "cursor-not-allowed opacity-60",
                triggerClassName
              )}
            >
              <span
                className={cn(
                  "truncate",
                  selectedCount === 0 && "text-neutral-500"
                )}
              >
                {triggerLabel}
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-neutral-500 transition-transform duration-200",
                  open && "rotate-180"
                )}
                aria-hidden="true"
              />
            </Listbox.Button>

            <Transition
              as={Fragment}
              show={open}
              enter="transition duration-150 ease-out"
              enterFrom="translate-y-1 opacity-0"
              enterTo="translate-y-0 opacity-100"
              leave="transition duration-100 ease-in"
              leaveFrom="translate-y-0 opacity-100"
              leaveTo="translate-y-1 opacity-0"
            >
              <Listbox.Options
                static
                className="absolute z-30 mt-2 w-full rounded-lg border border-border bg-card shadow-lg focus:outline-none"
              >
                {searchable ? (
                  <div className="border-b border-border p-2">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                      <input
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        onKeyDown={(event) => event.stopPropagation()}
                        placeholder={searchPlaceholder}
                        className="h-9 w-full rounded-md border border-border bg-background pl-8 pr-8 text-sm text-foreground outline-none transition-colors duration-150 placeholder:text-neutral-500 focus-visible:ring-2 focus-visible:ring-ring"
                      />
                      {query ? (
                        <button
                          type="button"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => setQuery("")}
                          className="absolute right-2 top-1/2 inline-flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-sm text-neutral-500 transition-colors duration-150 hover:bg-accent hover:text-foreground"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                ) : null}

                {multiple ? (
                  <div className="flex items-center justify-between border-b border-border px-2 py-1.5">
                    <button
                      type="button"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={handleSelectAll}
                      className={cn(
                        "rounded-md px-2 py-1 text-xs font-medium transition-colors duration-150",
                        allSelectableSelected
                          ? "bg-accent text-foreground"
                          : "text-neutral-600 hover:bg-accent hover:text-foreground"
                      )}
                    >
                      Select all
                    </button>
                    <button
                      type="button"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={handleSelectNone}
                      className="rounded-md px-2 py-1 text-xs font-medium text-neutral-600 transition-colors duration-150 hover:bg-accent hover:text-foreground"
                    >
                      Select none
                    </button>
                  </div>
                ) : null}

                <div className="p-1">
                  {filteredItems.length === 0 ? (
                    <div className="px-3 py-6 text-center text-sm text-neutral-500">
                      {emptyText}
                    </div>
                  ) : shouldVirtualize ? (
                    <VirtualList
                      rows={virtualRows}
                      height={virtualListHeight}
                      defaultRowSize={OPTION_ROW_HEIGHT}
                    />
                  ) : (
                    <div className="max-h-72 space-y-1 overflow-y-auto pr-1">
                      {groupedItems.map((group) => (
                        <div key={group.label} className="space-y-1">
                          <p className="px-2 py-1 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                            {group.label}
                          </p>
                          {group.items.map((item) => renderOption(item))}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Listbox.Options>
            </Transition>
          </div>
        )}
      </Listbox>
    </div>
  );
}

