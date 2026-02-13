"use client";

import { AlertTriangle } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/src/components/ui/button/button";
import { cn } from "@/lib/cn";

export type ErrorStateProps = {
  title: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  icon?: ReactNode;
  className?: string;
};

export default function ErrorState({
  title,
  message,
  onRetry,
  retryLabel = "Retry",
  icon,
  className
}: ErrorStateProps) {
  return (
    <section
      className={cn(
        "grid place-items-center gap-3 rounded-xl border border-border bg-card p-10 text-center",
        className
      )}
      role="alert"
    >
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-red-500/10 text-red-500">
        {icon ?? <AlertTriangle className="h-5 w-5" aria-hidden="true" />}
      </span>

      <div className="space-y-1">
        <p className="text-base font-semibold text-foreground">{title}</p>
        <p className="max-w-lg text-sm text-neutral-500">{message}</p>
      </div>

      {onRetry ? (
        <Button variant="secondary" onClick={onRetry}>
          {retryLabel}
        </Button>
      ) : null}
    </section>
  );
}

