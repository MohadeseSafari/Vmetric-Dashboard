import { Skeleton } from "@/src/components/ui/skeleton/skeleton";

export default function SettingsLoading() {
  return (
    <section className="space-y-6">
      <article className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="mt-2 h-4 w-80 max-w-full" />

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        </div>
      </article>
    </section>
  );
}
