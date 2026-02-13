import type * as AvatarPrimitive from "@radix-ui/react-avatar";
import type { ComponentPropsWithoutRef } from "react";

export type AvatarProps = Omit<ComponentPropsWithoutRef<typeof AvatarPrimitive.Root>, "children"> & {
  src?: string | null;
  alt?: string;
  name?: string;
  fallbackText?: string;
  fallbackImageSrc?: string;
  imageClassName?: string;
  fallbackClassName?: string;
};

export function resolveInitials(name?: string, fallback = "U") {
  if (!name?.trim()) {
    return fallback;
  }

  const parts = name.trim().split(/\s+/).filter(Boolean);
  const initials = parts
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  return initials || fallback;
}
