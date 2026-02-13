import type * as TooltipPrimitive from "@radix-ui/react-tooltip";
import type { ComponentPropsWithoutRef, ElementRef } from "react";

export type TooltipContentProps = ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>;
export type TooltipContentRef = ElementRef<typeof TooltipPrimitive.Content>;
