import { cn } from "@/lib/cn";
import type { SkeletonProps } from "./types";

export function Skeleton({ className, ...props }: SkeletonProps) {
  return <div className={cn("animate-pulse rounded-md bg-muted", className)} {...props} />;
}
