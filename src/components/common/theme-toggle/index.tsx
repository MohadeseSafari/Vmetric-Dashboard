"use client";

import { cn } from "@/lib/cn";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { useDictionary } from "@/i18n/use-dictionary";
import { FiMoon, FiSun } from "react-icons/fi";

type ThemeToggleProps = {
  className?: string;
};

export default function ThemeToggle({ className }: ThemeToggleProps) {
  const [mounted, setMounted] = useState(false);
  const { theme, resolvedTheme, setTheme } = useTheme();
  const t = useDictionary("theme");

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeTheme = mounted ? (resolvedTheme ?? theme ?? "light") : "light";

  const toggleTheme = () => {
    setTheme(activeTheme === "dark" ? "light" : "dark");
  };

  const isDark = activeTheme === "dark";
  const nextThemeLabel = isDark ? t("light") : t("dark");
  const Icon = isDark ? FiMoon : FiSun;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`${t("toggle")} (${nextThemeLabel})`}
      title={`${t("toggle")} (${nextThemeLabel})`}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border/80 bg-card/95 text-neutral-600 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className
      )}
    >
      <span
        className={cn(
          "grid h-5 w-5 place-items-center rounded-md transition-colors",
          isDark
            ? "bg-primary-500/15 text-primary-300"
            : "bg-amber-100 text-amber-600"
        )}
        aria-hidden="true"
      >
        <Icon className="h-3.5 w-3.5" />
      </span>
    </button>
  );
}
