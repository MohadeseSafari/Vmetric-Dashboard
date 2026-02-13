"use client";

import { ShoppingCart, Star } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Badge } from "@/src/components/ui/badge/badge";
import { Button } from "@/src/components/ui/button/button";
import { Card } from "@/src/components/ui/card/card";
import ImageFallback from "@/src/components/common/image-fallback";
import { localizeHref } from "@/lib/navigation";
import type { Product } from "@/types/products";

type ProductsGridProps = {
  products: Product[];
};

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2
});

function resolveStock(product: Product) {
  if (typeof product.stock !== "number") {
    return "Stock unknown";
  }

  if (product.stock <= 0) {
    return "Out of stock";
  }

  if (product.stock < 10) {
    return `${product.stock} left`;
  }

  return `${product.stock} in stock`;
}

export default function ProductsGrid({ products }: ProductsGridProps) {
  const pathname = usePathname();

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
      {products.map((product) => (
        <Card
          key={product.id}
          className="group relative overflow-hidden border border-border/80 bg-card p-0 shadow-sm transition-[box-shadow,transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-border hover:shadow-lg"
        >
          <div className="relative border-b border-border/70 p-3">
            <ImageFallback
              src={product.thumbnail}
              alt={product.title}
              fill
              sizes="(max-width: 1024px) 100vw, 32vw"
              containerClassName="aspect-[4/3] rounded-lg"
              imageClassName="object-cover"
            />
            <Badge className="absolute right-5 top-5 shadow-sm">
              {currencyFormatter.format(product.price)}
            </Badge>
          </div>

          <div className="space-y-4 p-4">
            <div className="space-y-1.5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-foreground">{product.title}</h3>
                  <p className="truncate text-xs text-neutral-500">{product.brand || "Unknown brand"}</p>
                </div>
                <Badge variant="secondary" className="shrink-0 capitalize">
                  {product.category}
                </Badge>
              </div>

              <p className="line-clamp-2 text-xs leading-relaxed text-neutral-600">{product.description}</p>
            </div>

            <div className="flex items-center gap-3 text-xs text-neutral-500">
              <span className="inline-flex items-center gap-1">
                <Star className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                {typeof product.rating === "number" ? product.rating.toFixed(1) : "N/A"}
              </span>
              <span>{resolveStock(product)}</span>
            </div>

            <div className="flex items-center gap-2 pt-0.5">
              <Link
                href={localizeHref(pathname, `/dashboard/products/${product.id}`)}
                className="inline-flex h-9 flex-1 items-center justify-center rounded-lg border border-neutral-300 bg-white px-3 text-xs font-semibold text-neutral-800 shadow-sm transition-colors duration-200 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                View details
              </Link>
              <Button
                variant="secondary"
                size="sm"
                className="h-9 px-3 text-xs"
                aria-label={`Add ${product.title} to cart`}
                leftIcon={<ShoppingCart className="h-3.5 w-3.5" />}
              >
                Add to cart
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}


