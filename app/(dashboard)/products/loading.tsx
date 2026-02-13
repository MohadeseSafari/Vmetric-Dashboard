import {
  ProductsFiltersSkeleton,
  ProductsTableSkeleton
} from "@/src/components/products/products-states";
import { Skeleton } from "@/src/components/ui/skeleton/skeleton";

export default function ProductsLoading() {
  return (
    <section className="space-y-5">
      <div className="space-y-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>

      <ProductsFiltersSkeleton />
      <ProductsTableSkeleton />
    </section>
  );
}



