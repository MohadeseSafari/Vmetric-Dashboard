import type { CheckedState } from "@radix-ui/react-checkbox";
import type { HTMLAttributes, ReactNode } from "react";

export type CheckboxSize = "sm" | "md" | "lg";

export type ContainerProps = HTMLAttributes<HTMLDivElement> & {
  m?: number | string;
  w?: number | string;
  width?: number | string;
};

export type CheckboxProps = {
  id?: string;
  name?: string;
  value?: string;
  checked?: CheckedState;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: CheckedState) => void;
  onChange?: (checked: boolean) => void;
  label?: ReactNode;
  helperText?: string;
  errorText?: string;
  containerProps?: ContainerProps;
  isInvalid?: boolean;
  isDisabled?: boolean;
  isRequired?: boolean;
  size?: CheckboxSize;
  colorScheme?: string;
  className?: string;
  children?: ReactNode;
  "aria-describedby"?: string;
};

export function mergeIds(...ids: Array<string | undefined>) {
  const merged = ids.filter((id): id is string => Boolean(id)).join(" ");
  return merged.length > 0 ? merged : undefined;
}

export function resolveSpace(value: number | string | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value === "number") {
    return `${value * 0.25}rem`;
  }

  const numeric = Number(value);
  if (!Number.isNaN(numeric)) {
    return `${numeric * 0.25}rem`;
  }

  return value;
}

export function resolveDimension(value: number | string | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  return typeof value === "number" ? `${value}px` : value;
}
