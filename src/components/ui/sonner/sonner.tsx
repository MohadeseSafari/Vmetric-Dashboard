"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import type { SonnerToasterProps } from "./types";

export function Toaster(props: SonnerToasterProps) {
  const { resolvedTheme } = useTheme();

  return <Sonner theme={(resolvedTheme as ToasterProps["theme"]) ?? "light"} {...props} />;
}
