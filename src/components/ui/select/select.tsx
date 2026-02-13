"use client";

import { forwardRef, useId } from "react";
import { LuChevronDown } from "react-icons/lu";
import { cn } from "@/lib/cn";
import { mergeIds, resolveDimension, resolveSpace, type SelectProps } from "./types";

const sizeClasses = {
  sm: "h-9 rounded-md px-3 text-sm",
  md: "h-10 rounded-md px-3.5 text-sm",
  lg: "h-12 rounded-lg px-4 text-base"
} as const;

const variantClasses = {
  outline: "border border-neutral-200 bg-white dark:border-neutral-700 dark:bg-neutral-900",
  filled: "border border-transparent bg-neutral-100 dark:bg-neutral-800/80",
  flushed: "rounded-none border-0 border-b border-neutral-300 bg-transparent px-0 dark:border-neutral-600"
} as const;

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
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
      size = "lg",
      variant = "outline",
      placeholder,
      multiple,
      ...selectProps
    },
    ref
  ) => {
    const reactId = useId();
    const selectId = id ?? `select-${reactId}`;
    const helperId = helperText ? `${selectId}-help` : undefined;
    const errorId = errorText ? `${selectId}-error` : undefined;
    const describedBy = mergeIds(selectProps["aria-describedby"], helperId, errorId);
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
        {label ? (
          <label htmlFor={selectId} className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
            {label}
          </label>
        ) : null}
        <div className="relative">
          <select
            ref={ref}
            {...selectProps}
            id={selectId}
            multiple={multiple}
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            disabled={isDisabled}
            required={isRequired}
            className={cn(
              "w-full appearance-none text-neutral-800 shadow-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:text-neutral-100",
              sizeClasses[size],
              variantClasses[variant],
              !multiple && "pr-10",
              invalid && "border-red-500 focus-visible:ring-red-500 dark:border-red-400",
              isDisabled && "cursor-not-allowed opacity-60",
              className
            )}
          >
            {placeholder && !multiple ? (
              <option value="" disabled={isRequired}>
                {placeholder}
              </option>
            ) : null}
            {children}
          </select>
          {!multiple ? (
            <span className="pointer-events-none absolute inset-y-0 right-0 flex w-10 items-center justify-center text-neutral-500">
              <LuChevronDown className="h-4 w-4" />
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

Select.displayName = "Select";

export type { SelectProps } from "./types";
