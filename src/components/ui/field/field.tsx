"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/cn";
import { resolveInvalidState, type FieldProps } from "./types";

export const Field = forwardRef<HTMLDivElement, FieldProps>(
  ({ label, helperText, errorText, optionalText = "Optional", isInvalid, isRequired, children, className, ...rest }, ref) => {
    const invalid = resolveInvalidState(isInvalid, errorText);

    return (
      <div
        ref={ref}
        className={cn("grid gap-1.5", className)}
        aria-invalid={invalid || undefined}
        aria-required={isRequired || undefined}
        {...rest}
      >
        {label ? (
          <div className="inline-flex items-center gap-2">
            <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">{label}</span>
            {!isRequired && optionalText ? (
              <span className="text-xs font-normal text-neutral-500 dark:text-neutral-400">
                {optionalText}
              </span>
            ) : null}
          </div>
        ) : null}
        {children}
        {helperText ? <p className="text-xs text-neutral-500 dark:text-neutral-400">{helperText}</p> : null}
        {errorText ? <p className="text-xs font-medium text-red-500">{errorText}</p> : null}
      </div>
    );
  }
);

Field.displayName = "Field";
