"use client";

import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  MoreHorizontal
} from "lucide-react";
import { Button } from "@/src/components/ui/button/button";
import { cn } from "@/lib/cn";
import type { PageItem, PaginationProps } from "./types";

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 30, 50];

function getPageItems(currentPage: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis", totalPages];
  }

  if (currentPage >= totalPages - 3) {
    return [
      1,
      "ellipsis",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages
    ];
  }

  return [
    1,
    "ellipsis",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "ellipsis",
    totalPages
  ];
}

function clampPage(page: number, totalPages: number) {
  return Math.max(1, Math.min(totalPages, page));
}

export default function Pagination({
  page,
  pageSize,
  total,
  selectedCount,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  disabled = false,
  layout = "default",
  onPageChange,
  onPageSizeChange,
  className
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = clampPage(page, totalPages);
  const pageItems = getPageItems(currentPage, totalPages);

  const startItem = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(total, currentPage * pageSize);

  if (layout === "table") {
    return (
      <section
        className={cn("rounded-xl border border-border bg-card p-4", className)}
        aria-label="Pagination"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-sm text-neutral-500">
            {selectedCount !== undefined
              ? `${selectedCount} of ${total} row(s) selected.`
              : `Showing ${startItem}-${endItem} of ${total}`}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-neutral-500">
              <span>Rows per page</span>
              <select
                value={pageSize}
                onChange={(event) => onPageSizeChange(Number(event.target.value))}
                disabled={disabled}
                className="h-9 rounded-md border border-border bg-background px-2 text-sm text-foreground shadow-sm outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring"
              >
                {pageSizeOptions.map((sizeOption) => (
                  <option key={sizeOption} value={sizeOption}>
                    {sizeOption}
                  </option>
                ))}
              </select>
            </label>

            <p className="text-sm text-foreground">
              Page {currentPage} of {totalPages}
            </p>

            <div className="flex items-center gap-1">
              <Button
                variant="secondary"
                size="sm"
                className="h-9 w-9 px-0"
                onClick={() => onPageChange(1)}
                disabled={disabled || currentPage <= 1}
                aria-label="First page"
              >
                <ChevronsLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="h-9 w-9 px-0"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={disabled || currentPage <= 1}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="h-9 w-9 px-0"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={disabled || currentPage >= totalPages}
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="h-9 w-9 px-0"
                onClick={() => onPageChange(totalPages)}
                disabled={disabled || currentPage >= totalPages}
                aria-label="Last page"
              >
                <ChevronsRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className={cn(
        "space-y-3 rounded-xl border border-border bg-card p-4",
        className
      )}
      aria-label="Pagination"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-neutral-500">
          Showing {startItem}-{endItem} of {total}
        </p>

        <label className="flex items-center gap-2 text-sm text-neutral-500">
          <span>Rows per page</span>
          <select
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            disabled={disabled}
            className="h-9 rounded-md border border-border bg-background px-2 text-sm text-foreground shadow-sm outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring"
          >
            {pageSizeOptions.map((sizeOption) => (
              <option key={sizeOption} value={sizeOption}>
                {sizeOption}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={disabled || currentPage <= 1}
          leftIcon={<ChevronLeft className="h-4 w-4" />}
        >
          Previous
        </Button>

        <div className="flex flex-wrap items-center gap-1">
          {pageItems.map((item, index) =>
            item === "ellipsis" ? (
              <span
                key={`ellipsis-${index}`}
                className="inline-flex h-9 w-9 items-center justify-center text-neutral-500"
              >
                <MoreHorizontal className="h-4 w-4" />
              </span>
            ) : (
              <Button
                key={item}
                variant={item === currentPage ? "primary" : "secondary"}
                size="sm"
                disabled={disabled}
                className="min-w-9 px-2.5"
                onClick={() => onPageChange(item)}
              >
                {item}
              </Button>
            )
          )}
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={disabled || currentPage >= totalPages}
          rightIcon={<ChevronRight className="h-4 w-4" />}
        >
          Next
        </Button>
      </div>
    </section>
  );
}


