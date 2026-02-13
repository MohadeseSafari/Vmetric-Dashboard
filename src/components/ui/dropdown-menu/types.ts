import type * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import type { ComponentPropsWithoutRef, ElementRef, HTMLAttributes } from "react";

export type DropdownMenuContentProps = ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>;
export type DropdownMenuItemProps = ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item>;
export type DropdownMenuLabelProps = ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label>;
export type DropdownMenuSeparatorProps = ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>;
export type DropdownMenuShortcutProps = HTMLAttributes<HTMLSpanElement>;

export type DropdownMenuContentRef = ElementRef<typeof DropdownMenuPrimitive.Content>;
export type DropdownMenuItemRef = ElementRef<typeof DropdownMenuPrimitive.Item>;
export type DropdownMenuLabelRef = ElementRef<typeof DropdownMenuPrimitive.Label>;
export type DropdownMenuSeparatorRef = ElementRef<typeof DropdownMenuPrimitive.Separator>;
