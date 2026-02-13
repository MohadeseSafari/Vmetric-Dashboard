"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/cn";
import { buttonVariants, type ButtonProps } from "./types";


export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant, size, loading = false, leftIcon, rightIcon, disabled, type = "button", children, ...props },
    ref
  ) => {
    const isLoading = Boolean(loading);

    return (
      <button
        ref={ref}
        type={type}
        className={cn(buttonVariants({ variant, size }), className)}
        data-loading={isLoading ? "true" : undefined}
        aria-busy={isLoading || undefined}
        disabled={disabled || isLoading}
        {...props}
      >
        <span className="inline-flex items-center gap-2">
          {isLoading ? (
            <span
              className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
              aria-hidden="true"
            />
          ) : (
            leftIcon
          )}
          <span className="inline-flex items-center">{children}</span>
          {!isLoading && rightIcon ? rightIcon : null}
        </span>
      </button>
    );
  }
);

Button.displayName = "Button";
