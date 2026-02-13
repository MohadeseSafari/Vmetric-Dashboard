"use client";

import { List, type RowComponentProps } from "react-window";
import { cn } from "@/lib/cn";
import type { VirtualListProps, VirtualListRow } from "./types";

export type { VirtualListRow } from "./types";

type RowData = {
  rows: VirtualListRow[];
  defaultRowSize: number;
};

function Row({ index, style, rows, defaultRowSize }: RowComponentProps<RowData>) {
  const row = rows[index];

  return (
    <div style={style} className="px-1">
      <div
        className={cn("w-full", row?.className)}
        data-row-key={row?.key}
        style={{ minHeight: row?.size ?? defaultRowSize }}
      >
        {row?.content}
      </div>
    </div>
  );
}

export default function VirtualList({
  rows,
  height,
  overscanCount = 5,
  defaultRowSize = 40,
  className
}: VirtualListProps) {
  if (rows.length === 0) {
    return null;
  }

  return (
    <List
      className={cn("rounded-md", className)}
      defaultHeight={height}
      overscanCount={overscanCount}
      rowComponent={Row}
      rowCount={rows.length}
      rowHeight={(index, rowData) =>
        rowData.rows[index]?.size ?? rowData.defaultRowSize
      }
      rowProps={{ rows, defaultRowSize }}
      style={{ height, width: "100%" }}
    />
  );
}
