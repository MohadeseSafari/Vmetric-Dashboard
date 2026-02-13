"use client";

import { forwardRef, useState } from "react";
import { LuEye, LuEyeOff } from "react-icons/lu";
import { Input } from "@/src/components/ui/input/input";
import { cn } from "@/lib/cn";
import { getPasswordStrengthMeta, type PasswordInputProps, type PasswordStrengthMeterProps } from "./types";

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  (
    {
      rootProps,
      defaultVisible = false,
      visible,
      onVisibleChange,
      visibilityIcon = { on: <LuEye />, off: <LuEyeOff /> },
      toggleButtonProps,
      isDisabled,
      ...rest
    },
    ref
  ) => {
    const isControlled = visible !== undefined;
    const [uncontrolledVisible, setUncontrolledVisible] = useState(defaultVisible);
    const isVisible = isControlled ? visible : uncontrolledVisible;
    const disabledState = Boolean(isDisabled);

    const toggleVisibility = () => {
      if (disabledState) {
        return;
      }

      const nextValue = !isVisible;

      if (!isControlled) {
        setUncontrolledVisible(nextValue);
      }

      onVisibleChange?.(nextValue);
    };

    return (
      <div {...rootProps}>
        <Input
          ref={ref}
          {...rest}
          isDisabled={disabledState}
          type={isVisible ? "text" : "password"}
          endAdornmentPointerEvents="auto"
          endAdornment={
            <button
              type="button"
              aria-label={isVisible ? "Hide password" : "Show password"}
              onMouseDown={(event) => event.preventDefault()}
              onClick={toggleVisibility}
              disabled={disabledState}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-700 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
              {...toggleButtonProps}
            >
              {isVisible ? visibilityIcon.off : visibilityIcon.on}
            </button>
          }
        />
      </div>
    );
  }
);

PasswordInput.displayName = "PasswordInput";

const selectedBarClasses = {
  red: "bg-red-500 dark:bg-red-400",
  orange: "bg-orange-500 dark:bg-orange-400",
  green: "bg-green-500 dark:bg-green-400"
} as const;

export const PasswordStrengthMeter = forwardRef<HTMLDivElement, PasswordStrengthMeterProps>(({ max = 4, value, className, ...rest }, ref) => {
  const clampedValue = Math.max(0, Math.min(value, max));
  const { label, colorScheme } = getPasswordStrengthMeta(clampedValue, max);

  return (
    <div ref={ref} className={cn("grid gap-1", className)} {...rest}>
      <div className="flex w-full gap-1">
        {Array.from({ length: max }).map((_, index) => {
          const isSelected = index < clampedValue;

          return (
            <div
              key={index}
              className={cn("h-1.5 flex-1 rounded-sm", isSelected ? selectedBarClasses[colorScheme] : "bg-neutral-200 dark:bg-neutral-700")}
            />
          );
        })}
      </div>
      <p className="text-xs text-neutral-500 dark:text-neutral-400">Strength: {label}</p>
    </div>
  );
});

PasswordStrengthMeter.displayName = "PasswordStrengthMeter";


