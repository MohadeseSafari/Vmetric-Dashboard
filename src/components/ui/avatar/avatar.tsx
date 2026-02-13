"use client";

import * as React from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { cn } from "@/lib/cn";
import { resolveInitials, type AvatarProps } from "./types";

export const Avatar = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Root>,
  AvatarProps
>(
  (
    {
      className,
      src,
      alt,
      name,
      fallbackText,
      fallbackImageSrc = "/images/avatar-fallback.png",
      imageClassName,
      fallbackClassName,
      ...props
    },
    ref
  ) => {
    const resolvedSource = React.useMemo(() => src?.trim() || fallbackImageSrc, [fallbackImageSrc, src]);

    const [imageSource, setImageSource] = React.useState(resolvedSource);
    const [showInitials, setShowInitials] = React.useState(false);

    React.useEffect(() => {
      setImageSource(resolvedSource);
      setShowInitials(false);
    }, [resolvedSource]);

    const initials = fallbackText ?? resolveInitials(name);

    return (
      <AvatarPrimitive.Root
        ref={ref}
        className={cn("relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full", className)}
        {...props}
      >
        {!showInitials ? (
          <AvatarPrimitive.Image
            src={imageSource}
            alt={alt ?? `${name ?? "User"} avatar`}
            className={cn("aspect-square h-full w-full object-cover", imageClassName)}
            onError={() => {
              if (imageSource !== fallbackImageSrc) {
                setImageSource(fallbackImageSrc);
                return;
              }

              setShowInitials(true);
            }}
          />
        ) : null}

        <AvatarPrimitive.Fallback
          delayMs={showInitials ? 0 : 500}
          className={cn(
            "flex h-full w-full items-center justify-center rounded-full bg-muted text-xs font-medium text-foreground",
            fallbackClassName
          )}
        >
          {initials}
        </AvatarPrimitive.Fallback>
      </AvatarPrimitive.Root>
    );
  }
);

Avatar.displayName = "Avatar";
