"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, ShoppingCart, Star } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Badge } from "@/src/components/ui/badge/badge";
import { Button } from "@/src/components/ui/button/button";
import ImageFallback from "@/src/components/common/image-fallback";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/src/components/ui/table/table";
import { localizeHref } from "@/lib/navigation";
import type { Product, ProductSortBy, SortOrder } from "@/types/products";

type ProductsTableProps = {
  products: Product[];
  sortBy?: ProductSortBy;
  order?: SortOrder;
  onSortChange: (sortBy?: ProductSortBy, order?: SortOrder) => void;
};

type SortHeaderProps = {
  label: string;
  column: ProductSortBy;
  activeSortBy?: ProductSortBy;
  activeOrder?: SortOrder;
  onSortChange: (sortBy?: ProductSortBy, order?: SortOrder) => void;
  className?: string;
};

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2
});

function getStockBadge(stock?: number) {
  if (stock === undefined) {
    return {
      label: "Unknown",
      variant: "outline" as const
    };
  }

  if (stock <= 0) {
    return {
      label: "Out of stock",
      variant: "outline" as const
    };
  }

  if (stock < 10) {
    return {
      label: `Low (${stock})`,
      variant: "secondary" as const
    };
  }

  return {
    label: `In stock (${stock})`,
    variant: "default" as const
  };
}

function getNextSortState(
  currentSortBy: ProductSortBy | undefined,
  currentOrder: SortOrder | undefined,
  targetSortBy: ProductSortBy
) {
  if (currentSortBy !== targetSortBy) {
    return {
      sortBy: targetSortBy,
      order: "asc" as SortOrder
    };
  }

  if (currentOrder === "asc") {
    return {
      sortBy: targetSortBy,
      order: "desc" as SortOrder
    };
  }

  return {
    sortBy: undefined,
    order: undefined
  };
}

function SortHeader({
  label,
  column,
  activeSortBy,
  activeOrder,
  onSortChange,
  className
}: SortHeaderProps) {
  const isActive = activeSortBy === column;

  const Icon = !isActive ? ArrowUpDown : activeOrder === "asc" ? ArrowUp : ArrowDown;
  const srDirection = !isActive ? "not sorted" : activeOrder === "asc" ? "sorted ascending" : "sorted descending";

  return (
    <TableHead className={className}>
      <button
        type="button"
        onClick={() => {
          const nextSort = getNextSortState(activeSortBy, activeOrder, column);
          onSortChange(nextSort.sortBy, nextSort.order);
        }}
        className="inline-flex items-center gap-1.5 rounded-md text-xs font-semibold uppercase tracking-wide text-neutral-500 transition-colors duration-150 hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <span>{label}</span>
        <span className="sr-only">{srDirection}</span>
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </TableHead>
  );
}

export default function ProductsTable({
  products,
  sortBy,
  order,
  onSortChange
}: ProductsTableProps) {
  const pathname = usePathname();

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <Table>
        <TableHeader>
          <TableRow>
            <SortHeader
              label="Product"
              column="title"
              activeSortBy={sortBy}
              activeOrder={order}
              onSortChange={onSortChange}
            />
            <TableHead>Category</TableHead>
            <SortHeader
              label="Price"
              column="price"
              activeSortBy={sortBy}
              activeOrder={order}
              onSortChange={onSortChange}
            />
            <TableHead>Rating</TableHead>
            <TableHead>Stock</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {products.map((product) => {
            const stock = getStockBadge(product.stock);

            return (
              <TableRow key={product.id}>
                <TableCell>
                  <div className="flex min-w-0 items-center gap-3">
                    <ImageFallback
                      src={product.thumbnail}
                      alt={product.title}
                      fill
                      sizes="56px"
                      containerClassName="aspect-square w-14 shrink-0 rounded-md border border-border/80"
                      imageClassName="object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{product.title}</p>
                      <p className="line-clamp-1 text-xs text-neutral-500">{product.brand || "Unknown brand"}</p>
                    </div>
                  </div>
                </TableCell>

                <TableCell>
                  <Badge variant="secondary" className="capitalize">
                    {product.category}
                  </Badge>
                </TableCell>

                <TableCell className="text-sm font-semibold text-foreground">
                  {currencyFormatter.format(product.price)}
                </TableCell>

                <TableCell>
                  <span className="inline-flex items-center gap-1 text-neutral-600">
                    <Star className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                    {typeof product.rating === "number" ? product.rating.toFixed(1) : "-"}
                  </span>
                </TableCell>

                <TableCell>
                  <Badge variant={stock.variant}>{stock.label}</Badge>
                </TableCell>

                <TableCell>
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={localizeHref(pathname, `/dashboard/products/${product.id}`)}
                      className="inline-flex h-8 items-center justify-center rounded-md border border-neutral-300 bg-white px-2.5 text-xs font-medium text-neutral-700 shadow-sm transition-colors duration-150 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      View details
                    </Link>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="h-8 px-2.5 text-xs"
                      aria-label={`Add ${product.title} to cart`}
                      leftIcon={<ShoppingCart className="h-3.5 w-3.5" />}
                    >
                      Add to cart
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}


