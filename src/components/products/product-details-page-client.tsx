"use client";

import { ArrowLeft, Star } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import ErrorState from "@/src/components/common/error-state";
import { Badge } from "@/src/components/ui/badge/badge";
import { Button } from "@/src/components/ui/button/button";
import { Card } from "@/src/components/ui/card/card";
import { Empty } from "@/src/components/ui/empty/empty";
import ImageFallback from "@/src/components/common/image-fallback";
import { Skeleton } from "@/src/components/ui/skeleton/skeleton";
import { cn } from "@/lib/cn";
import { localizeHref } from "@/lib/navigation";
import { useProductQuery } from "@/hooks/use-product-query";
import type { Product } from "@/types/products";

type ProductDetailsPageClientProps = {
  productId: number;
};

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2
});

function resolveGalleryImages(product: Product) {
  const images = [...(product.images ?? []), product.thumbnail].filter(Boolean);
  const unique = Array.from(new Set(images));

  return unique.length > 0 ? unique : [];
}

function resolveStockBadge(stock?: number) {
  if (typeof stock !== "number") {
    return { label: "Unknown", variant: "outline" as const };
  }

  if (stock <= 0) {
    return { label: "Out of stock", variant: "outline" as const };
  }

  if (stock < 10) {
    return { label: `Low (${stock})`, variant: "secondary" as const };
  }

  return { label: `${stock} in stock`, variant: "default" as const };
}

function ProductDetailsSkeleton() {
  return (
    <section className="space-y-5">
      <Skeleton className="h-9 w-40" />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]">
        <Card className="space-y-4 border border-border p-4">
          <Skeleton className="aspect-[4/3] w-full rounded-xl" />
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="aspect-square w-full rounded-lg" />
            ))}
          </div>
        </Card>

        <Card className="space-y-4 border border-border p-5">
          <div className="space-y-2">
            <Skeleton className="h-7 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
          <Skeleton className="h-20 w-full rounded-lg" />
          <div className="grid gap-3 sm:grid-cols-2">
            <Skeleton className="h-16 w-full rounded-lg" />
            <Skeleton className="h-16 w-full rounded-lg" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </Card>
      </div>
    </section>
  );
}

type ProductDetailsErrorStateProps = {
  message?: string;
  onRetry: () => void;
};

function ProductDetailsErrorState({ message, onRetry }: ProductDetailsErrorStateProps) {
  return (
    <ErrorState
      title="Could not load product details"
      message={message || "Please try again. If this keeps happening, check your connection."}
      onRetry={onRetry}
    />
  );
}

type ProductDetailsEmptyStateProps = {
  href: string;
  title: string;
  description: string;
};

function ProductDetailsEmptyState({
  href,
  title,
  description
}: ProductDetailsEmptyStateProps) {
  return (
    <Empty
      title={title}
      description={description}
      action={
        <Link
          href={href}
          className="inline-flex h-9 items-center justify-center rounded-lg border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-800 shadow-sm transition-colors duration-200 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Back to products
        </Link>
      }
    />
  );
}

export default function ProductDetailsPageClient({
  productId
}: ProductDetailsPageClientProps) {
  const pathname = usePathname();
  const productsHref = localizeHref(pathname, "/dashboard/products");

  const productQuery = useProductQuery(productId, {
    meta: {
      toastError: false
    }
  });

  const product = productQuery.data ?? null;
  const [activeImage, setActiveImage] = useState<string>("");

  const galleryImages = useMemo(() => {
    if (!product) {
      return [];
    }

    return resolveGalleryImages(product);
  }, [product]);

  useEffect(() => {
    setActiveImage(galleryImages[0] ?? "");
  }, [galleryImages]);

  const isInitialLoading = productQuery.isLoading && !productQuery.data;
  const isInitialError = productQuery.isError && !productQuery.data;

  if (!Number.isInteger(productId) || productId < 1) {
    return (
      <section className="space-y-5">
        <Link
          href={productsHref}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 text-sm font-medium text-neutral-800 shadow-sm transition-colors duration-200 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to products
        </Link>
        <ProductDetailsEmptyState
          href={productsHref}
          title="Invalid product id"
          description="The requested product identifier is not valid."
        />
      </section>
    );
  }

  if (isInitialLoading) {
    return <ProductDetailsSkeleton />;
  }

  if (isInitialError) {
    return (
      <ProductDetailsErrorState
        message={productQuery.error instanceof Error ? productQuery.error.message : undefined}
        onRetry={() => productQuery.refetch()}
      />
    );
  }

  if (!product) {
    return (
      <section className="space-y-5">
        <Link
          href={productsHref}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 text-sm font-medium text-neutral-800 shadow-sm transition-colors duration-200 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to products
        </Link>
        <ProductDetailsEmptyState
          href={productsHref}
          title="Product not found"
          description="The selected product no longer exists or could not be loaded."
        />
      </section>
    );
  }

  const stockBadge = resolveStockBadge(product.stock);

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={productsHref}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 text-sm font-medium text-neutral-800 shadow-sm transition-colors duration-200 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to products
        </Link>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => productQuery.refetch()}
          loading={productQuery.isFetching}
        >
          Refresh details
        </Button>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]">
        <Card className="space-y-4 border border-border p-4 shadow-sm">
          <ImageFallback
            src={activeImage || product.thumbnail}
            alt={product.title}
            fill
            sizes="(max-width: 1280px) 100vw, 56vw"
            containerClassName="aspect-[4/3] rounded-xl border border-border/70"
            imageClassName="object-cover"
          />

          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {galleryImages.map((imageUrl, index) => (
              <button
                key={`${imageUrl}-${index}`}
                type="button"
                onClick={() => setActiveImage(imageUrl)}
                className={cn(
                  "relative overflow-hidden rounded-lg border border-border/70 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  activeImage === imageUrl ? "ring-2 ring-primary-500" : "hover:border-border hover:shadow-sm"
                )}
                aria-label={`Show image ${index + 1}`}
              >
                <ImageFallback
                  src={imageUrl}
                  alt={`${product.title} preview ${index + 1}`}
                  fill
                  sizes="120px"
                  containerClassName="aspect-square"
                  imageClassName="object-cover"
                />
              </button>
            ))}
          </div>
        </Card>

        <Card className="space-y-5 border border-border p-5 shadow-sm">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="capitalize">
                {product.category}
              </Badge>
              <Badge variant={stockBadge.variant}>{stockBadge.label}</Badge>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">{product.title}</h1>
            <p className="text-sm text-neutral-500">{product.brand || "Unknown brand"}</p>
          </div>

          <div className="rounded-xl border border-border bg-muted/30 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">Price</p>
            <p className="mt-1 text-3xl font-semibold text-foreground">{currencyFormatter.format(product.price)}</p>
            {typeof product.discountPercentage === "number" ? (
              <p className="mt-1 text-xs text-emerald-600">
                {product.discountPercentage.toFixed(1)}% promotional discount
              </p>
            ) : null}
          </div>

          <p className="text-sm leading-relaxed text-neutral-600">{product.description}</p>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-border bg-card p-3">
              <p className="text-xs uppercase tracking-wide text-neutral-500">Rating</p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <Star className="h-4 w-4 text-amber-500" aria-hidden="true" />
                {typeof product.rating === "number" ? product.rating.toFixed(1) : "N/A"}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-3">
              <p className="text-xs uppercase tracking-wide text-neutral-500">SKU</p>
              <p className="mt-1 text-sm font-semibold text-foreground">#{product.id}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" aria-label={`Add ${product.title} to cart`}>
              Add to cart
            </Button>
            <Button variant="secondary" size="sm">
              Save for later
            </Button>
          </div>
        </Card>
      </div>
    </section>
  );
}


