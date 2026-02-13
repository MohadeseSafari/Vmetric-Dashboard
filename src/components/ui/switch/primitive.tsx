"use client";

import * as React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cn } from "@/lib/cn";

const Switch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SwitchPrimitive.Root
    ref={ref}
    className={cn(
      "group peer relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-neutral-300 bg-neutral-200 shadow-inner transition-[background-color,border-color,box-shadow,filter] duration-300 ease-in-out hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:border-neutral-300 disabled:bg-neutral-200 disabled:opacity-55 disabled:hover:brightness-100 data-[state=checked]:border-primary-500 data-[state=checked]:bg-primary-600 dark:border-neutral-600 dark:bg-neutral-700 dark:disabled:border-neutral-700 dark:disabled:bg-neutral-800 dark:data-[state=checked]:border-primary-500 dark:data-[state=checked]:bg-primary-500",
      className
    )}
    {...props}
  >
    <SwitchPrimitive.Thumb
      className={cn(
        "pointer-events-none block h-5 w-5 rounded-full bg-white shadow-[0_2px_8px_rgba(15,23,42,0.22)] ring-0 transition-transform duration-300 ease-in-out will-change-transform group-active:scale-[0.97] data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0 dark:bg-neutral-50"
      )}
    />
  </SwitchPrimitive.Root>
));
Switch.displayName = SwitchPrimitive.Root.displayName;

export { Switch };
