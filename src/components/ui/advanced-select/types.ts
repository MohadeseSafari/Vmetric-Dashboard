import type { ReactNode } from "react";

export type AdvancedSelectItem = {
  value: string;
  label: string;
  group?: string;
  keywords?: string[];
  disabled?: boolean;
};

export type AdvancedSelectProps = {
  label?: string;
  placeholder?: string;
  value: string | string[] | null;
  onChange: (value: string | string[]) => void;
  items: AdvancedSelectItem[];
  multiple?: boolean;
  disabled?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyText?: string;
  maxPanelHeight?: number;
  virtualizationThreshold?: number;
  className?: string;
  triggerClassName?: string;
};

export type GroupedItems = {
  label: string;
  items: AdvancedSelectItem[];
};

export type AdvancedSelectRenderOption = (item: AdvancedSelectItem) => ReactNode;
