"use client";

import { Gamepad2 } from "lucide-react";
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

type GamesSkeletonProps = {
  count?: number;
};

type GamesRowsSkeletonProps = {
  rows?: number;
};

type GamesEmptyStateProps = {
  onClearFilters: () => void;
};

type GamesErrorStateProps = {
  message?: string;
  onRetry: () => void;
};

export function GamesFiltersSkeleton() {
  return (
    <section className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="grid gap-3 2xl:grid-cols-[minmax(260px,1fr)_260px_260px_240px_auto] 2xl:items-end">
        <Skeleton className="h-10 w-full" />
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

export function GamesTableSkeleton({ rows = 10 }: GamesRowsSkeletonProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <Table className="table-fixed">
        <TableHeader>
          <TableRow>
            <TableHead className="w-[36%]">Name</TableHead>
            <TableHead className="w-[10%]">Rating</TableHead>
            <TableHead className="w-[14%]">Released</TableHead>
            <TableHead className="w-[16%]">Genres</TableHead>
            <TableHead className="w-[18%]">Platforms</TableHead>
            <TableHead className="w-[6%] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: rows }, (_, index) => (
            <TableRow key={index}>
              <TableCell className="w-[36%]">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-14 w-14 rounded-md" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-28" />
                  </div>
                </div>
              </TableCell>
              <TableCell className="w-[10%]">
                <Skeleton className="h-4 w-16" />
              </TableCell>
              <TableCell className="w-[14%]">
                <Skeleton className="h-4 w-24" />
              </TableCell>
              <TableCell className="w-[16%]">
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-16 rounded-full" />
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>
              </TableCell>
              <TableCell className="w-[18%]">
                <Skeleton className="h-4 w-36" />
              </TableCell>
              <TableCell className="w-[6%]">
                <div className="ml-auto w-fit">
                  <Skeleton className="h-8 w-20 rounded-md" />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function GamesGridSkeleton({ count = 9 }: GamesSkeletonProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <Card key={index} className="overflow-hidden border border-border p-0 shadow-sm">
          <Skeleton className="aspect-[16/9] w-full rounded-none" />
          <div className="space-y-3 p-4">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-24" />
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-6 w-14 rounded-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-9 w-full rounded-lg" />
          </div>
        </Card>
      ))}
    </div>
  );
}

export function GamesEmptyState({ onClearFilters }: GamesEmptyStateProps) {
  return (
    <Empty
      icon={<Gamepad2 className="h-5 w-5" />}
      title="No games found"
      description="Try a different search or filters. You can also clear all filters to restore the full list."
      action={
        <Button variant="secondary" onClick={onClearFilters}>
          Clear filters
        </Button>
      }
    />
  );
}

export function GamesErrorState({ message, onRetry }: GamesErrorStateProps) {
  return (
    <ErrorState
      title="Couldn't load games"
      message={message || "Please try again. If this persists, check your RAWG API key and network connection."}
      onRetry={onRetry}
    />
  );
}

