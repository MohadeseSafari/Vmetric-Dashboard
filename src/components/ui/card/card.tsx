"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/cn";
import { cardVariants, type CardProps, type CardSectionProps } from "./types";

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant, size, bordered, ...props }, ref) => (
    <div ref={ref} className={cn(cardVariants({ variant, size, bordered }), className)} {...props} />
  )
);

Card.displayName = "Card";

export const CardHeader = forwardRef<HTMLDivElement, CardSectionProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col gap-1", className)} {...props} />
  )
);

CardHeader.displayName = "CardHeader";

export const CardBody = forwardRef<HTMLDivElement, CardSectionProps>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn(className)} {...props} />
);

CardBody.displayName = "CardBody";

export const CardFooter = forwardRef<HTMLDivElement, CardSectionProps>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn(className)} {...props} />
);

CardFooter.displayName = "CardFooter";
