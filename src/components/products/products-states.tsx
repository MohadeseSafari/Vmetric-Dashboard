"use client";

import { SearchX } from "lucide-react";
import ErrorState from "@/src/components/common/error-state";
import { Button } from "@/src/components/ui/button/button";
import { Card } from "@/src/components/ui/card/card";
import { Empty } from "@/src/components/ui/empty/empty";
import { Skeleton } from "@/src/components/ui/skeleton/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/src/components/ui/table/table";

type ProductsSkeletonProps = {
  count?: number;
};

type ProductsRowsSkeletonProps = {
  rows?: number;
};

type ProductsEmptyStateProps = {
  onClearFilters: () => void;
};

type ProductsErrorStateProps = {
  message?: string;
  onRetry: () => void;
};

export function ProductsFiltersSkeleton() {
  return (
    <section className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="grid gap-3 xl:grid-cols-[minmax(220px,1fr)_250px_220px_auto] xl:items-end">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <div className="flex justify-end gap-2">
          <Skeleton className="h-8 w-8 rounded-lg" />
          <Skeleton className="h-8 w-8 rounded-lg" />
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
      </div>
    </section>
  );
}

export function ProductsTableSkeleton({ rows = 10 }: ProductsRowsSkeletonProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Product</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Rating</TableHead>
            <TableHead>Stock</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: rows }, (_, index) => (
            <TableRow key={index}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Skeleton className="h-14 w-14 rounded-md" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-36" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Skeleton className="h-6 w-20 rounded-full" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-16" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-12" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-6 w-24 rounded-full" />
              </TableCell>
              <TableCell>
                <div className="ml-auto flex w-fit items-center gap-2">
                  <Skeleton className="h-8 w-20 rounded-md" />
                  <Skeleton className="h-8 w-16 rounded-md" />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function ProductsGridSkeleton({ count = 9 }: ProductsSkeletonProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <Card key={index} className="overflow-hidden border border-border p-0 shadow-sm">
          <div className="space-y-3 border-b border-border p-3">
            <Skeleton className="aspect-[4/3] w-full rounded-lg" />
          </div>
          <div className="space-y-3 p-4">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-5/6" />
            <div className="flex items-center gap-2 pt-1">
              <Skeleton className="h-9 flex-1 rounded-lg" />
              <Skeleton className="h-9 w-20 rounded-lg" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

export function ProductsEmptyState({ onClearFilters }: ProductsEmptyStateProps) {
  return (
    <Empty
      icon={<SearchX className="h-5 w-5" />}
      title="No products found"
      description="Try different filters, or clear active filters to restore all products."
      action={
        <Button variant="secondary" onClick={onClearFilters}>
          Clear filters
        </Button>
      }
    />
  );
}

export function ProductsErrorState({ message, onRetry }: ProductsErrorStateProps) {
  return (
    <ErrorState
      title="Couldn't load products"
      message={message || "Please try again. If this keeps happening, check your network connection."}
      onRetry={onRetry}
    />
  );
}


