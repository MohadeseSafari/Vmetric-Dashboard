"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type EmptyStateProps = {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
};

export default function EmptyState({
  title,
  description,
  action,
  icon,
  className
}: EmptyStateProps) {
  return (
    <section
      className={cn(
        "grid place-items-center gap-3 rounded-xl border border-dashed border-border bg-card p-10 text-center",
        className
      )}
      role="status"
      aria-live="polite"
    >
      {icon ? (
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-muted text-neutral-500">
          {icon}
        </span>
      ) : null}

      <div className="space-y-1">
        <p className="text-base font-semibold text-foreground">{title}</p>
        <p className="max-w-lg text-sm text-neutral-500">{description}</p>
      </div>

      {action ?? null}
    </section>
  );
}
