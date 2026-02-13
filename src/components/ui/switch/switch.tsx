"use client";

import { forwardRef, useId } from "react";
import { Switch as SwitchPrimitive } from "./primitive";
import { cn } from "@/lib/cn";
import { mergeIds, resolveDimension, resolveSpace, type SwitchProps } from "./types";

const sizeClasses = {
  sm: "scale-90",
  md: "",
  lg: "scale-110"
} as const;

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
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
      ...switchProps
    },
    ref
  ) => {
    const reactId = useId();
    const switchId = id ?? `switch-${reactId}`;
    const helperId = helperText ? `${switchId}-help` : undefined;
    const errorId = errorText ? `${switchId}-error` : undefined;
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
          htmlFor={switchId}
          className={cn(
            "inline-flex items-center gap-2 text-sm text-neutral-900 dark:text-neutral-100",
            isDisabled && "cursor-not-allowed opacity-60"
          )}
        >
          <SwitchPrimitive
            ref={ref}
            {...switchProps}
            id={switchId}
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            disabled={isDisabled}
            required={isRequired}
            className={cn(
              sizeClasses[size],
              invalid && "focus-visible:ring-red-500",
              colorScheme === "brand" && "data-[state=checked]:bg-primary-600"
            )}
            onCheckedChange={(checked) => {
              onCheckedChange?.(checked);
              onChange?.(checked);
            }}
          />
          <span className={className}>{label ?? children}</span>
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

Switch.displayName = "Switch";
