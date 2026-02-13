"use client";

import { Tab } from "@headlessui/react";
import { useMemo } from "react";
import { cn } from "@/lib/cn";
import type { TabsProps } from "./types";

export type { TabsItem } from "./types";

export function Tabs({
  items,
  value,
  defaultValue,
  onValueChange,
  className,
  listClassName,
  panelClassName,
  "aria-label": ariaLabel
}: TabsProps) {
  const selectedIndex = useMemo(() => {
    if (!value) {
      return undefined;
    }

    const foundIndex = items.findIndex((item) => item.value === value);
    return foundIndex >= 0 ? foundIndex : 0;
  }, [items, value]);

  const defaultIndex = useMemo(() => {
    if (!defaultValue) {
      return 0;
    }

    const foundIndex = items.findIndex((item) => item.value === defaultValue);
    return foundIndex >= 0 ? foundIndex : 0;
  }, [defaultValue, items]);

  return (
    <Tab.Group
      selectedIndex={selectedIndex}
      defaultIndex={defaultIndex}
      onChange={(index) => onValueChange?.(items[index]?.value ?? items[0]?.value ?? "")}
    >
      <div className={cn("grid gap-3", className)}>
        <Tab.List
          className={cn(
            "inline-flex w-fit items-center gap-1 rounded-lg border border-border bg-muted/40 p-1",
            listClassName
          )}
          aria-label={ariaLabel}
        >
          {items.map((item) => (
            <Tab
              key={item.value}
              disabled={item.disabled}
              className={({ selected }) =>
                cn(
                  "inline-flex h-8 items-center justify-center rounded-md px-3 text-sm font-medium transition-colors duration-150",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  selected
                    ? "bg-background text-foreground shadow-sm"
                    : "text-neutral-600 hover:bg-accent/70 hover:text-foreground",
                  item.disabled && "cursor-not-allowed opacity-50"
                )
              }
            >
              {item.label}
            </Tab>
          ))}
        </Tab.List>

        <Tab.Panels className={cn(panelClassName)}>
          {items.map((item) => (
            <Tab.Panel key={item.value}>{item.content}</Tab.Panel>
          ))}
        </Tab.Panels>
      </div>
    </Tab.Group>
  );
}
