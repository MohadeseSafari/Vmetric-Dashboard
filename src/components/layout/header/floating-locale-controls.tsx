"use client";

import LanguageSwitcher from "@/src/components/common/language-switcher";
import ThemeToggle from "@/src/components/common/theme-toggle";
import { usePathname } from "next/navigation";

type FloatingLocaleControlsProps = {
  locale: string;
};

export default function FloatingLocaleControls({
  locale
}: FloatingLocaleControlsProps) {
  const pathname = usePathname() ?? "";
  const segments = pathname.split("/").filter(Boolean);
  const firstSegment = segments[0];
  const routeRoot = firstSegment === locale ? segments[1] : firstSegment;

  if (routeRoot === "dashboard" || routeRoot === "login") {
    return null;
  }

  return (
    <div
      className={`fixed top-5 z-40 flex items-center gap-2 rounded-2xl border border-border/70 bg-background/85 p-1.5 shadow-lg backdrop-blur sm:top-7 ${locale === "fa" ? "left-5 sm:left-7" : "right-5 sm:right-7"}`}
    >
      <LanguageSwitcher />
      <ThemeToggle />
    </div>
  );
}

