"use client";

import { Sheet, SheetContent, SheetTitle } from "@/src/components/ui/sheet/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/src/components/ui/tooltip/tooltip";
import { BrandMark } from "@/src/components/common/brand/brand-mark";
import { cn } from "@/lib/cn";
import { dashboardNavItems, isNavItemActive, localizeHref } from "@/lib/navigation";
import { LifeBuoy } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

type SidebarProps = {
  collapsed: boolean;
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
};

type SidebarPanelProps = {
  collapsed: boolean;
  pathname: string;
  onNavigate?: () => void;
};

function SidebarPanel({ collapsed, pathname, onNavigate }: SidebarPanelProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-[72px] items-center border-b border-border/80 px-4">
        <Link
          href={localizeHref(pathname, "/dashboard")}
          onClick={onNavigate}
          className={cn(
            "group flex w-full items-center rounded-xl text-foreground transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            collapsed ? "justify-center p-1" : "justify-start p-1.5"
          )}
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-primary-200/70 bg-linear-to-br from-primary-200/70 to-primary-100 shadow-sm transition-colors duration-200 group-hover:from-primary-300/70 group-hover:to-primary-200/70 dark:border-primary-500/30 dark:from-primary-500/20 dark:to-primary-500/10 dark:group-hover:from-primary-500/25 dark:group-hover:to-primary-500/15">
            <BrandMark className="h-5 w-5" />
          </span>

          <span
            className={cn(
              "ml-3 flex min-w-0 flex-col transition-all duration-200",
              collapsed ? "pointer-events-none -translate-x-2 opacity-0" : "translate-x-0 opacity-100"
            )}
          >
            <span className="truncate font-heading text-sm font-semibold tracking-tight">Vemetric</span>
            <span className="truncate text-[11px] text-neutral-500">Admin Console</span>
          </span>
        </Link>
      </div>

      <TooltipProvider delayDuration={100}>
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {!collapsed ? (
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
              Main
            </p>
          ) : null}

          <div className="space-y-1">
            {dashboardNavItems.map((item) => {
              const active = isNavItemActive(pathname, item.href);
              const Icon = item.icon;

              const linkNode = (
                <Link
                  key={item.href}
                  href={localizeHref(pathname, item.href)}
                  onClick={onNavigate}
                  aria-label={collapsed ? item.label : undefined}
                  className={cn(
                    "group relative flex h-10 items-center rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    collapsed ? "justify-center px-0" : "px-3",
                    active
                      ? "bg-accent text-foreground shadow-sm"
                      : "text-neutral-600 hover:translate-x-0.5 hover:bg-accent/70 hover:text-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "absolute left-0 top-2 h-6 w-1 rounded-r-full bg-primary-500 transition-opacity duration-200",
                      active ? "opacity-100" : "opacity-0 group-hover:opacity-70"
                    )}
                    aria-hidden="true"
                  />
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors duration-200",
                      active ? "text-foreground" : "text-neutral-500"
                    )}
                  />
                  <span
                    className={cn(
                      "ml-3 truncate transition-all duration-200",
                      collapsed ? "pointer-events-none -translate-x-2 opacity-0" : "translate-x-0 opacity-100"
                    )}
                  >
                    {item.label}
                  </span>
                </Link>
              );

              if (!collapsed) {
                return <div key={item.href}>{linkNode}</div>;
              }

              return (
                <Tooltip key={item.href}>
                  <TooltipTrigger asChild>{linkNode}</TooltipTrigger>
                  <TooltipContent side="right">{item.label}</TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        </nav>
      </TooltipProvider>

      <div className="border-t border-border/80 px-3 py-3">
        {!collapsed ? (
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
            Help
          </p>
        ) : null}

        <Link
          href={localizeHref(pathname, "/dashboard/settings")}
          onClick={onNavigate}
          aria-label={collapsed ? "Support" : undefined}
          className={cn(
            "group flex h-10 items-center rounded-lg text-sm text-neutral-600 transition-all duration-200 hover:translate-x-0.5 hover:bg-accent/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            collapsed ? "justify-center px-0" : "px-3"
          )}
        >
          <LifeBuoy className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span
            className={cn(
              "ml-3 truncate transition-all duration-200",
              collapsed ? "pointer-events-none -translate-x-2 opacity-0" : "translate-x-0 opacity-100"
            )}
          >
            Support
          </span>
        </Link>
      </div>
    </div>
  );
}

export default function Sidebar({
  collapsed,
  mobileOpen,
  onMobileOpenChange
}: SidebarProps) {
  const pathname = usePathname();

  useEffect(() => {
    onMobileOpenChange(false);
  }, [onMobileOpenChange, pathname]);

  return (
    <>
      <aside
        className={cn(
          "hidden border-r border-border/80 bg-card shadow-sm lg:flex lg:flex-col lg:transition-[width] lg:duration-300 lg:ease-in-out",
          collapsed ? "lg:w-[88px]" : "lg:w-[286px]"
        )}
      >
        <SidebarPanel collapsed={collapsed} pathname={pathname} />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={onMobileOpenChange}>
        <SheetContent
          side="left"
          className="w-[286px] border-r border-border bg-card p-0 shadow-xl sm:max-w-[320px]"
        >
          <SheetTitle className="sr-only">Navigation menu</SheetTitle>
          <SidebarPanel
            collapsed={false}
            pathname={pathname}
            onNavigate={() => onMobileOpenChange(false)}
          />
        </SheetContent>
      </Sheet>
    </>
  );
}


