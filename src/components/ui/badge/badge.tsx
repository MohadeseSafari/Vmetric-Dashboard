import { cn } from "@/lib/cn";
import { badgeVariants, type BadgeProps } from "./types";

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
