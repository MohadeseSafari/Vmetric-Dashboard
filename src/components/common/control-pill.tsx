"use client";

import { cn } from "@/lib/cn";
import LanguageSwitcher from "@/src/components/common/language-switcher";
import ThemeToggle from "@/src/components/common/theme-toggle";
import { Separator } from "@/src/components/ui/separator/separator";

type ControlPillProps = {
  className?: string;
};

export default function ControlPill({ className }: ControlPillProps) {
  return (
    <div
      role="group"
      aria-label="Language and theme controls"
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-border/80 bg-background/70 p-1 shadow-sm backdrop-blur-md",
        className
      )}
    >
      <LanguageSwitcher className="h-9 rounded-full border-transparent bg-transparent px-3 text-foreground shadow-none hover:translate-y-0 hover:bg-muted/80 focus-visible:ring-ring/80 focus-visible:ring-offset-0" />
      <Separator orientation="vertical" className="h-5 bg-border/80" />
      <ThemeToggle showLabel className="h-9 rounded-full border-transparent bg-transparent px-3 text-foreground shadow-none hover:translate-y-0 hover:bg-muted/80 focus-visible:ring-ring/80 focus-visible:ring-offset-0" />
    </div>
  );
}
