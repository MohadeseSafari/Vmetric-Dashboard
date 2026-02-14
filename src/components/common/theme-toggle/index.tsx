"use client";

import { cn } from "@/lib/cn";
import { useTheme } from "next-themes";
import { type MouseEvent, useEffect, useRef, useState } from "react";
import { useDictionary } from "@/i18n/use-dictionary";
import { FiMoon, FiSun } from "react-icons/fi";

type ThemeToggleProps = {
  className?: string;
  showLabel?: boolean;
};

type ThemeName = "light" | "dark";

const DEFAULT_THEME_TRANSITION_MS = 500;

type ViewTransition = {
  ready: Promise<void>;
};

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => ViewTransition;
};

function normalizeTheme(themeValue: string | undefined): ThemeName {
  return themeValue === "dark" ? "dark" : "light";
}

export default function ThemeToggle({ className, showLabel = false }: ThemeToggleProps) {
  const [mounted, setMounted] = useState(false);
  const [optimisticTheme, setOptimisticTheme] = useState<ThemeName | null>(null);
  const optimisticResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { theme, resolvedTheme, setTheme } = useTheme();
  const t = useDictionary("theme");

  useEffect(() => {
    setMounted(true);

    return () => {
      if (optimisticResetTimerRef.current) {
        clearTimeout(optimisticResetTimerRef.current);
      }
    };
  }, []);

  const activeTheme: ThemeName = mounted ? normalizeTheme(resolvedTheme ?? theme ?? "light") : "light";
  const visualTheme: ThemeName = optimisticTheme ?? activeTheme;

  useEffect(() => {
    if (optimisticTheme && activeTheme === optimisticTheme) {
      setOptimisticTheme(null);

      if (optimisticResetTimerRef.current) {
        clearTimeout(optimisticResetTimerRef.current);
        optimisticResetTimerRef.current = null;
      }
    }
  }, [activeTheme, optimisticTheme]);

  const getThemeTransitionMs = () => {
    const rawDuration = getComputedStyle(document.documentElement)
      .getPropertyValue("--theme-transition-duration")
      .trim()
      .toLowerCase();

    if (rawDuration.endsWith("ms")) {
      const parsed = Number.parseFloat(rawDuration.slice(0, -2));
      return Number.isFinite(parsed) ? parsed : DEFAULT_THEME_TRANSITION_MS;
    }

    if (rawDuration.endsWith("s")) {
      const parsed = Number.parseFloat(rawDuration.slice(0, -1));
      return Number.isFinite(parsed) ? parsed * 1000 : DEFAULT_THEME_TRANSITION_MS;
    }

    const parsed = Number.parseFloat(rawDuration);
    return Number.isFinite(parsed) ? parsed : DEFAULT_THEME_TRANSITION_MS;
  };

  const toggleTheme = (event: MouseEvent<HTMLButtonElement>) => {
    if (!mounted) {
      return;
    }

    const nextTheme: ThemeName = activeTheme === "dark" ? "light" : "dark";
    const transitionMs = getThemeTransitionMs();
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const documentWithTransition = document as DocumentWithViewTransition;
    const shouldUseViewTransition =
      !prefersReducedMotion &&
      typeof documentWithTransition.startViewTransition === "function";

    setOptimisticTheme(nextTheme);
    const applyTheme = () => {
      setTheme(nextTheme);
    };

    if (shouldUseViewTransition) {
      const buttonRect = event.currentTarget.getBoundingClientRect();
      const x = buttonRect.left + buttonRect.width / 2;
      const y = buttonRect.top + buttonRect.height / 2;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const transition = documentWithTransition.startViewTransition?.(() => {
        applyTheme();
      });

      transition?.ready
        .then(() => {
          const keyframes: Keyframe[] = [
            { clipPath: `circle(0px at ${x}px ${y}px)` },
            { clipPath: `circle(${endRadius}px at ${x}px ${y}px)` }
          ];

          const options: KeyframeAnimationOptions & { pseudoElement?: string } = {
            duration: transitionMs,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "both",
            pseudoElement: "::view-transition-new(root)"
          };

          document.documentElement.animate(keyframes, options);
        })
        .catch(() => {
          setOptimisticTheme(null);
        });
    } else {
      applyTheme();
    }

    if (optimisticResetTimerRef.current) {
      clearTimeout(optimisticResetTimerRef.current);
    }

    optimisticResetTimerRef.current = setTimeout(() => {
      setOptimisticTheme(null);
      optimisticResetTimerRef.current = null;
    }, transitionMs + 150);
  };

  const isDark = visualTheme === "dark";
  const lightThemeLabel = t("light");
  const darkThemeLabel = t("dark");
  const nextThemeLabel = isDark ? t("light") : t("dark");
  const currentThemeLabel = isDark ? t("dark") : t("light");

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`${t("toggle")} (${currentThemeLabel} -> ${nextThemeLabel})`}
      title={`${t("toggle")} (${currentThemeLabel} -> ${nextThemeLabel})`}
      className={cn(
        "inline-flex h-9 items-center justify-center rounded-xl border border-border/80 bg-card/95 text-neutral-600 dark:text-neutral-200 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        showLabel ? "gap-2 rounded-full px-2.5" : "w-9",
        className
      )}
    >
      <span
        className={cn(
          "relative grid h-5 w-5 place-items-center transition-[color] duration-(--theme-transition-duration) [transition-timing-function:var(--theme-transition-easing)]",
          isDark
            ? "text-primary-300"
            : "text-amber-600"
        )}
        aria-hidden="true"
      >
        <FiSun
          className={cn(
            "absolute h-3.5 w-3.5 transition-[opacity,transform] duration-(--theme-transition-duration) ease-(--theme-transition-easing)",
            isDark ? "rotate-90 scale-75 opacity-0" : "rotate-0 scale-100 opacity-100"
          )}
        />
        <FiMoon
          className={cn(
            "absolute h-3.5 w-3.5 transition-[opacity,transform] duration-(--theme-transition-duration) ease-(--theme-transition-easing)",
            isDark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-75 opacity-0"
          )}
        />
      </span>
      {showLabel ? (
        <span className="relative inline-grid min-w-[4.5ch] place-items-center text-[11px] font-semibold uppercase tracking-[0.08em] text-foreground">
          <span
            className={cn(
              "col-start-1 row-start-1 transition-[opacity,transform,color] duration-(--theme-transition-duration) ease-(--theme-transition-easing)",
              isDark ? "pointer-events-none -translate-y-0.5 opacity-0" : "translate-y-0 opacity-100"
            )}
          >
            {lightThemeLabel}
          </span>
          <span
            className={cn(
              "col-start-1 row-start-1 transition-[opacity,transform,color] duration-(--theme-transition-duration) ease-(--theme-transition-easing)",
              isDark ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-0.5 opacity-0"
            )}
          >
            {darkThemeLabel}
          </span>
        </span>
      ) : null}
    </button>
  );
}
