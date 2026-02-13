import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:pointer-events-none disabled:opacity-60",
  {
    variants: {
      variant: {
        primary:
          "border border-transparent bg-primary-600 bg-linear-to-r from-primary-600 to-primary-500 text-white shadow-sm hover:from-primary-700 hover:to-primary-600 active:from-primary-700 active:to-primary-700",
        secondary:
          "border border-neutral-300 bg-white text-neutral-900 shadow-sm hover:bg-neutral-50",
        ghost:
          "bg-transparent text-neutral-700 hover:bg-neutral-100",
        dark:
          "bg-neutral-900 bg-linear-to-r from-neutral-900 to-neutral-800 text-white shadow-sm hover:from-neutral-800 hover:to-neutral-700 active:from-neutral-900 active:to-neutral-900"
      },
      size: {
        sm: "h-9 px-3 text-xs",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-base"
      }
    },
    defaultVariants: {
      variant: "primary",
      size: "md"
    }
  }
);

export type ButtonVariants = VariantProps<typeof buttonVariants>;

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  ButtonVariants & {
    loading?: boolean;
    leftIcon?: ReactNode;
    rightIcon?: ReactNode;
  };
