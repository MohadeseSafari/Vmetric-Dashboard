import {
  GamesFiltersSkeleton,
  GamesTableSkeleton
} from "@/src/components/games/games-states";
import { Skeleton } from "@/src/components/ui/skeleton/skeleton";

export default function GamesLoading() {
  return (
    <section className="space-y-5">
      <div className="space-y-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>

      <GamesFiltersSkeleton />
      <GamesTableSkeleton />
    </section>
  );
}

