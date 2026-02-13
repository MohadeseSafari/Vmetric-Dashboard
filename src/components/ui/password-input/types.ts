import type { ButtonHTMLAttributes, HTMLAttributes, ReactElement } from "react";
import type { InputProps } from "@/src/components/ui/input/types";

export type PasswordVisibilityProps = {
  defaultVisible?: boolean;
  visible?: boolean;
  onVisibleChange?: (visible: boolean) => void;
  visibilityIcon?: {
    on: ReactElement;
    off: ReactElement;
  };
};

export type PasswordInputProps = Omit<InputProps, "type" | "endAdornment" | "endAdornmentPointerEvents"> &
  PasswordVisibilityProps & {
    rootProps?: HTMLAttributes<HTMLDivElement>;
    toggleButtonProps?: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label" | "onClick" | "type">;
  };

export type PasswordStrengthMeterProps = HTMLAttributes<HTMLDivElement> & {
  max?: number;
  value: number;
};

export function getPasswordStrengthMeta(value: number, max: number) {
  const percent = max <= 0 ? 0 : (value / max) * 100;

  if (percent < 33) {
    return { label: "Low", colorScheme: "red" as const };
  }

  if (percent < 66) {
    return { label: "Medium", colorScheme: "orange" as const };
  }

  return { label: "High", colorScheme: "green" as const };
}

