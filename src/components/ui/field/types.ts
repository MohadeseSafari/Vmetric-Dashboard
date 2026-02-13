import type { HTMLAttributes, ReactNode } from "react";

export type FieldProps = HTMLAttributes<HTMLDivElement> & {
  label?: ReactNode;
  helperText?: ReactNode;
  errorText?: ReactNode;
  optionalText?: ReactNode;
  children: ReactNode;
  isInvalid?: boolean;
  isRequired?: boolean;
};

export function resolveInvalidState(isInvalid: FieldProps["isInvalid"], errorText?: ReactNode) {
  return isInvalid ?? Boolean(errorText);
}
