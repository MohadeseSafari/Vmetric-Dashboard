import type { ReactNode } from "react";

export type VirtualListRow = {
  key: string;
  content: ReactNode;
  size?: number;
  className?: string;
};

export type VirtualListProps = {
  rows: VirtualListRow[];
  height: number;
  overscanCount?: number;
  defaultRowSize?: number;
  className?: string;
};
