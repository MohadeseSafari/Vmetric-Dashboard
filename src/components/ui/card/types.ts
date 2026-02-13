import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";

export const cardVariants = cva(
  "rounded-xl bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-100",
  {
    variants: {
      variant: {
        default: "shadow-sm",
        muted: "bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100",
        elevated: "shadow-md"
      },
      size: {
        sm: "p-4",
        md: "p-6",
        lg: "p-8"
      },
      bordered: {
        true: "border border-slate-200/80 dark:border-slate-800",
        false: ""
      }
    },
    defaultVariants: {
      variant: "default",
      size: "md",
      bordered: true
    }
  }
);

export type CardVariants = VariantProps<typeof cardVariants>;

export type CardProps = HTMLAttributes<HTMLDivElement> & CardVariants;
export type CardSectionProps = HTMLAttributes<HTMLDivElement>;
