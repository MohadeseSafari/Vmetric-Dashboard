"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Skeleton } from "@/src/components/ui/skeleton/skeleton";
import { cn } from "@/lib/cn";

type ImageWithSkeletonProps = Omit<ImageProps, "src" | "className"> & {
  src?: string | null;
  containerClassName?: string;
  imageClassName?: string;
  skeletonClassName?: string;
  fallbackSrc?: string;
  fallbackLabel?: string;
  aspectRatio?: string;
};

export default function ImageWithSkeleton({
  src,
  alt,
  containerClassName,
  imageClassName,
  skeletonClassName,
  fallbackSrc = "/images/game-fallback.png",
  fallbackLabel = "Image unavailable",
  aspectRatio,
  onLoad,
  onError,
  style,
  ...props
}: ImageWithSkeletonProps) {
  const normalizedSource = useMemo(() => src?.trim() || fallbackSrc, [fallbackSrc, src]);

  const [currentSource, setCurrentSource] = useState(normalizedSource);
  const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");

  useEffect(() => {
    setCurrentSource(normalizedSource);
    setStatus("loading");
  }, [normalizedSource]);

  return (
    <div
      className={cn("relative overflow-hidden bg-muted", containerClassName)}
      style={{
        aspectRatio,
        ...style
      }}
    >
      {status !== "loaded" ? (
        <div
          className="absolute inset-0 z-10 opacity-100 transition-opacity duration-300"
          aria-hidden="true"
        >
          <Skeleton className={cn("h-full w-full rounded-none", skeletonClassName)} />
        </div>
      ) : null}

      {status !== "error" ? (
        <Image
          {...props}
          alt={alt}
          src={currentSource}
          onLoad={(event) => {
            setStatus("loaded");
            onLoad?.(event);
          }}
          onError={(event) => {
            if (currentSource !== fallbackSrc) {
              setCurrentSource(fallbackSrc);
              setStatus("loading");
            } else {
              setStatus("error");
            }
            onError?.(event);
          }}
          className={cn(
            "transition-opacity duration-500",
            status === "loaded" ? "opacity-100" : "opacity-0",
            imageClassName
          )}
        />
      ) : null}

      {status === "error" ? (
        <div className="absolute inset-0 z-20 grid place-items-center bg-muted/90 px-3 text-center text-xs font-medium text-neutral-500">
          {fallbackLabel}
        </div>
      ) : null}
    </div>
  );
}

