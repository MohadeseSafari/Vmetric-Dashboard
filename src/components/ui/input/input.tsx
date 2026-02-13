"use client";

import { cn } from "@/lib/cn";
import { forwardRef, useId } from "react";
import { mergeIds, resolveDimension, resolveSpace, type InputProps } from "./types";

const sizeClasses = {
  sm: "h-9 rounded-md px-3 text-sm",
  md: "h-10 rounded-md px-3.5 text-sm",
  lg: "h-12 rounded-lg px-4 text-base",
} as const;

const variantClasses = {
  outline: "border border-neutral-200 bg-white dark:border-neutral-700 dark:bg-neutral-900",
  filled: "border border-transparent bg-neutral-100 dark:bg-neutral-800/80",
  flushed: "rounded-none border-0 border-b border-neutral-300 bg-transparent px-0 dark:border-neutral-600",
} as const;

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      helperText,
      errorText,
      startAdornment,
      endAdornment,
      endAdornmentPointerEvents = "none",
      containerProps,
      id,
      isInvalid,
      isDisabled,
      isRequired,
      className,
      size = "lg",
      variant = "outline",
      style,
      ...inputProps
    },
    ref
  ) => {
    const reactId = useId();
    const inputId = id ?? `input-${reactId}`;
    const helperId = helperText ? `${inputId}-help` : undefined;
    const errorId = errorText ? `${inputId}-error` : undefined;
    const describedBy = mergeIds(inputProps["aria-describedby"], helperId, errorId);
    const invalid = isInvalid ?? Boolean(errorText);

    const { className: containerClassName, m, w, width, style: containerStyle, ...restContainerProps } = containerProps ?? {};

    return (
      <div
        className={cn("grid gap-1.5", containerClassName)}
        style={{
          margin: resolveSpace(m),
          width: resolveDimension(width ?? w),
          ...containerStyle,
        }}
        {...restContainerProps}
      >
        {label ? (
          <label htmlFor={inputId} className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
            {label}
          </label>
        ) : null}
        <div className="relative">
          {startAdornment ? (
            <span className="pointer-events-none absolute inset-y-0 left-0 flex w-10 items-center justify-center text-neutral-500">
              {startAdornment}
            </span>
          ) : null}
          <input
            ref={ref}
            {...inputProps}
            id={inputId}
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            disabled={isDisabled}
            required={isRequired}
            className={cn(
              "flex w-full text-neutral-800 shadow-sm outline-none transition-colors placeholder:text-neutral-500 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:text-neutral-100",
              sizeClasses[size],
              variantClasses[variant],
              startAdornment && "pl-10",
              endAdornment && "pr-10",
              invalid && "border-red-500 focus-visible:ring-red-500 dark:border-red-400",
              isDisabled && "cursor-not-allowed opacity-60",
              className
            )}
            style={{
              ...style,
            }}
          />
          {endAdornment ? (
            <span
              className={cn(
                "absolute inset-y-0 right-0 flex w-10 items-center justify-center text-neutral-500",
                endAdornmentPointerEvents === "auto" ? "pointer-events-auto" : "pointer-events-none"
              )}
            >
              {endAdornment}
            </span>
          ) : null}
        </div>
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

Input.displayName = "Input";
