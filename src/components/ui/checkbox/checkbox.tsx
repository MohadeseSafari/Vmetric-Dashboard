"use client";

import { forwardRef, useId } from "react";
import { Checkbox as CheckboxPrimitive } from "./primitive";
import { cn } from "@/lib/cn";
import { mergeIds, resolveDimension, resolveSpace, type CheckboxProps } from "./types";

const sizeClasses = {
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-5 w-5"
} as const;

export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(
  (
    {
      label,
      helperText,
      errorText,
      containerProps,
      id,
      isInvalid,
      isDisabled,
      isRequired,
      className,
      children,
      size = "md",
      colorScheme,
      onCheckedChange,
      onChange,
      "aria-describedby": ariaDescribedBy,
      ...checkboxProps
    },
    ref
  ) => {
    const reactId = useId();
    const checkboxId = id ?? `checkbox-${reactId}`;
    const helperId = helperText ? `${checkboxId}-help` : undefined;
    const errorId = errorText ? `${checkboxId}-error` : undefined;
    const describedBy = mergeIds(ariaDescribedBy, helperId, errorId);
    const invalid = isInvalid ?? Boolean(errorText);

    const {
      className: containerClassName,
      m,
      w,
      width,
      style: containerStyle,
      ...restContainerProps
    } = containerProps ?? {};

    return (
      <div
        className={cn("grid gap-1.5", containerClassName)}
        style={{
          margin: resolveSpace(m),
          width: resolveDimension(width ?? w),
          ...containerStyle
        }}
        {...restContainerProps}
      >
        <label
          htmlFor={checkboxId}
          className={cn(
            "inline-flex items-center gap-2 text-sm text-neutral-900 dark:text-neutral-100",
            isDisabled && "cursor-not-allowed opacity-60"
          )}
        >
          <CheckboxPrimitive
            ref={ref}
            {...checkboxProps}
            id={checkboxId}
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            disabled={isDisabled}
            required={isRequired}
            className={cn(
              sizeClasses[size],
              invalid && "border-red-500 data-[state=checked]:border-red-500 data-[state=checked]:bg-red-500"
            )}
            onCheckedChange={(checked) => {
              onCheckedChange?.(checked);
              onChange?.(checked === true);
            }}
          />
          <span
            className={cn(
              className,
              colorScheme === "brand" && "text-neutral-900 dark:text-neutral-100"
            )}
          >
            {label ?? children}
          </span>
        </label>
        {helperText ? (
          <p id={helperId} className="text-xs text-neutral-500 dark:text-neutral-400">
            {helperText}
          </p>
        ) : null}
        {errorText ? (
          <p id={errorId} className="text-xs font-medium text-red-500">
            {errorText}
          </p>
        ) : null}
      </div>
    );
  }
);

Checkbox.displayName = "Checkbox";
