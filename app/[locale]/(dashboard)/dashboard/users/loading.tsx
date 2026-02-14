import { UsersTableSkeleton } from "@/src/components/users/users-table";
import { Skeleton } from "@/src/components/ui/skeleton/skeleton";

export default function UsersLoading() {
  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-28" />
        <Skeleton className="h-4 w-[34rem] max-w-full" />
      </div>

      <section className="rounded-xl border border-border bg-card p-4 shadow-sm">
        <div className="grid gap-3 xl:grid-cols-[minmax(220px,1fr)_220px_220px_auto] xl:items-end">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <div className="flex justify-end gap-2">
            <Skeleton className="h-9 w-24 rounded-lg" />
            <Skeleton className="h-9 w-28 rounded-lg" />
          </div>
        </div>
      </section>

      <UsersTableSkeleton />
    </section>
  );
}
