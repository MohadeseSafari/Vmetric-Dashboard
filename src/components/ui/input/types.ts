import type { HTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

export type InputSize = "sm" | "md" | "lg";
export type InputVariant = "outline" | "filled" | "flushed";

export type ContainerProps = HTMLAttributes<HTMLDivElement> & {
  m?: number | string;
  w?: number | string;
  width?: number | string;
};

type NativeInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "disabled" | "required">;

export type InputProps = NativeInputProps & {
  label?: string;
  helperText?: string;
  errorText?: string;
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
  endAdornmentPointerEvents?: "none" | "auto";
  containerProps?: ContainerProps;
  size?: InputSize;
  variant?: InputVariant;
  isInvalid?: boolean;
  isDisabled?: boolean;
  isRequired?: boolean;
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
