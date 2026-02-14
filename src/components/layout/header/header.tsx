"use client";

import LanguageSwitcher from "@/src/components/common/language-switcher";
import ThemeToggle from "@/src/components/common/theme-toggle";
import { Avatar } from "@/src/components/ui/avatar/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/src/components/ui/dropdown-menu/dropdown-menu";
import { Sheet, SheetContent, SheetTitle } from "@/src/components/ui/sheet/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/src/components/ui/tooltip/tooltip";
import { cn } from "@/lib/cn";
import { normalizeError } from "@/lib/http/error";
import { getBreadcrumbs, getPageTitle, localizeHref } from "@/lib/navigation";
import { toastError } from "@/lib/toast/toast";
import { authQueryKeys, logout } from "@/services/auth-api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  ChevronRight,
  LogOut,
  Menu,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  User
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useMemo, useState } from "react";
import { toast } from "sonner";

type HeaderProps = {
  isCollapsed: boolean;
  onToggleSidebar: () => void;
  onOpenMobileSidebar: () => void;
};

type NotificationItem = {
  id: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
};

const initialNotifications: NotificationItem[] = [
  {
    id: "1",
    title: "New checkout issue detected",
    body: "Payments in EU region show elevated failure rates.",
    time: "2m ago",
    unread: true
  },
  {
    id: "2",
    title: "Inventory sync completed",
    body: "Catalog quantities were refreshed successfully.",
    time: "18m ago",
    unread: true
  },
  {
    id: "3",
    title: "Monthly report generated",
    body: "The revenue summary for this month is ready.",
    time: "1h ago",
    unread: false
  },
  {
    id: "4",
    title: "New team member invited",
    body: "Jordan Kim was added to the operations workspace.",
    time: "3h ago",
    unread: false
  }
];

type IconButtonProps = {
  "aria-label": string;
  onClick?: () => void;
  className?: string;
  children: ReactNode;
};

function IconButton({ children, className, ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-neutral-600 dark:text-neutral-200 shadow-sm transition-colors duration-200 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

function SearchField({ id }: { id: string }) {
  return (
    <div className="w-full">
      <label htmlFor={id} className="sr-only">
        Search
      </label>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400 dark:text-neutral-300"
          aria-hidden="true"
        />
        <input
          id={id}
          type="search"
          placeholder="Search dashboard..."
          className="h-9 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-foreground shadow-sm transition-colors duration-200 placeholder:text-neutral-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        />
      </div>
    </div>
  );
}

type NotificationsMenuProps = {
  notifications: NotificationItem[];
  onMarkAllAsRead: () => void;
  onMarkAsRead: (id: string) => void;
};

function NotificationsMenu({
  notifications,
  onMarkAllAsRead,
  onMarkAsRead
}: NotificationsMenuProps) {
  const unreadCount = notifications.filter((notification) => notification.unread).length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton aria-label="Open notifications">
          <span className="relative inline-flex h-4 w-4 items-center justify-center">
            <Bell className="h-4 w-4" aria-hidden="true" />
            {unreadCount > 0 ? (
              <span className="absolute -right-3 -top-3 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-primary-600 px-1 text-[10px] font-semibold text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            ) : null}
          </span>
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-82.5 p-2">
        <div className="flex items-center justify-between px-2 py-1.5">
          <DropdownMenuLabel className="p-0">Notifications</DropdownMenuLabel>
          <button
            type="button"
            onClick={onMarkAllAsRead}
            className="text-xs font-medium text-primary-700 transition-colors hover:text-primary-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Mark all as read
          </button>
        </div>

        <DropdownMenuSeparator />

        <div className="max-h-80 space-y-1 overflow-y-auto px-1 py-1">
          {notifications.map((notification) => (
            <button
              key={notification.id}
              type="button"
              onClick={() => onMarkAsRead(notification.id)}
              className={cn(
                "w-full rounded-lg border px-2.5 py-2 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                notification.unread
                  ? "border-primary-200/60 bg-primary-50/60 hover:bg-primary-50"
                  : "border-transparent hover:bg-accent"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold text-foreground">{notification.title}</p>
                <span className="shrink-0 text-[11px] text-neutral-500">{notification.time}</span>
              </div>
              <p className="mt-1 text-xs text-neutral-600">{notification.body}</p>
            </button>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type UserMenuProps = {
  isSigningOut: boolean;
  onSignOut: () => void;
};

function UserMenu({ isSigningOut, onSignOut }: UserMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Open user menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background shadow-sm transition-colors duration-200 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <Avatar className="h-8 w-8" src="https://i.pravatar.cc/80?img=12" name="Alex Lee" alt="User avatar" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Alex Lee</DropdownMenuLabel>
        <DropdownMenuLabel className="pt-0 text-xs font-normal text-neutral-500">
          alex@acme.com
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <User className="mr-2 h-4 w-4 text-neutral-500 dark:text-neutral-300" aria-hidden="true" />
          Profile
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Settings className="mr-2 h-4 w-4 text-neutral-500 dark:text-neutral-300" aria-hidden="true" />
          Account settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-red-600 focus:bg-red-50 focus:text-red-700 dark:focus:bg-red-950/40 data-disabled:text-red-300"
          disabled={isSigningOut}
          onSelect={(event) => {
            event.preventDefault();
            onSignOut();
          }}
        >
          <LogOut className="mr-2 h-4 w-4" aria-hidden="true" />
          {isSigningOut ? "Signing out..." : "Sign out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function Header({
  isCollapsed,
  onToggleSidebar,
  onOpenMobileSidebar
}: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const breadcrumbs = getBreadcrumbs(pathname);
  const pageTitle = getPageTitle(pathname);

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: authQueryKeys.me() });
      queryClient.clear();
      toast.success("Signed out successfully.");
      router.replace("/login");
    },
    onError: (error) => {
      toastError(normalizeError(error));
    }
  });

  const [notifications, setNotifications] =
    useState<NotificationItem[]>(initialNotifications);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const unreadCount = useMemo(
    () => notifications.filter((notification) => notification.unread).length,
    [notifications]
  );

  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/85">
      <TooltipProvider delayDuration={100}>
        <div className="flex items-start gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 pt-0.5">
            <Tooltip>
              <TooltipTrigger asChild>
                <IconButton
                  className="lg:hidden"
                  aria-label="Open sidebar"
                  onClick={onOpenMobileSidebar}
                >
                  <Menu className="h-4 w-4" aria-hidden="true" />
                </IconButton>
              </TooltipTrigger>
              <TooltipContent>Open navigation</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <IconButton
                  className="hidden lg:inline-flex"
                  aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                  onClick={onToggleSidebar}
                >
                  {isCollapsed ? (
                    <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                  )}
                </IconButton>
              </TooltipTrigger>
              <TooltipContent>{isCollapsed ? "Expand sidebar" : "Collapse sidebar"}</TooltipContent>
            </Tooltip>
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-semibold tracking-tight text-foreground sm:text-xl">
              {pageTitle}
            </h1>
            <nav aria-label="Breadcrumb" className="mt-1">
              <ol className="flex flex-wrap items-center gap-1 text-xs text-neutral-500">
                {breadcrumbs.map((item, index) => {
                  const isLast = index === breadcrumbs.length - 1;
                  return (
                    <li key={`${item.href}-${item.label}`} className="flex items-center gap-1">
                      {isLast ? (
                        <span className="truncate text-neutral-500">{item.label}</span>
                      ) : (
                        <Link
                          href={localizeHref(pathname, item.href)}
                          className={cn(
                            "max-w-32 truncate rounded-sm transition-colors duration-150 hover:text-foreground",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          )}
                        >
                          {item.label}
                        </Link>
                      )}
                      {!isLast ? (
                        <ChevronRight className="h-3.5 w-3.5 text-neutral-400 dark:text-neutral-300" aria-hidden="true" />
                      ) : null}
                    </li>
                  );
                })}
              </ol>
            </nav>
          </div>

          <div className="hidden min-w-0 flex-none items-center gap-2 md:flex">
            <div className="w-56 lg:w-72">
              <SearchField id="dashboard-search" />
            </div>
            <LanguageSwitcher className="shrink-0" />
            <ThemeToggle className="shrink-0" />
            <NotificationsMenu
              notifications={notifications}
              onMarkAllAsRead={() => {
                setNotifications((currentNotifications) =>
                  currentNotifications.map((notification) => ({
                    ...notification,
                    unread: false
                  }))
                );
              }}
              onMarkAsRead={(id) => {
                setNotifications((currentNotifications) =>
                  currentNotifications.map((notification) =>
                    notification.id === id
                      ? { ...notification, unread: false }
                      : notification
                  )
                );
              }}
            />
            <UserMenu
              isSigningOut={logoutMutation.isPending}
              onSignOut={() => {
                if (logoutMutation.isPending) {
                  return;
                }
                logoutMutation.mutate();
              }}
            />
          </div>

          <div className="flex flex-none items-center gap-2 md:hidden">
            <Tooltip>
              <TooltipTrigger asChild>
                <IconButton
                  aria-label="Open search"
                  onClick={() => setMobileSearchOpen(true)}
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                </IconButton>
              </TooltipTrigger>
              <TooltipContent>Search</TooltipContent>
            </Tooltip>

            <NotificationsMenu
              notifications={notifications}
              onMarkAllAsRead={() => {
                setNotifications((currentNotifications) =>
                  currentNotifications.map((notification) => ({
                    ...notification,
                    unread: false
                  }))
                );
              }}
              onMarkAsRead={(id) => {
                setNotifications((currentNotifications) =>
                  currentNotifications.map((notification) =>
                    notification.id === id
                      ? { ...notification, unread: false }
                      : notification
                  )
                );
              }}
            />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconButton aria-label="Open quick settings">
                  <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                </IconButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-62.5 p-3">
                <p className="px-1 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  Quick settings
                </p>
                <div className="mt-2 flex flex-col gap-2">
                  <LanguageSwitcher />
                  <ThemeToggle />
                </div>
                <DropdownMenuSeparator />
                <p className="px-1 text-xs text-neutral-500">
                  {unreadCount > 0
                    ? `${unreadCount} unread notifications`
                    : "No unread notifications"}
                </p>
              </DropdownMenuContent>
            </DropdownMenu>

            <UserMenu
              isSigningOut={logoutMutation.isPending}
              onSignOut={() => {
                if (logoutMutation.isPending) {
                  return;
                }
                logoutMutation.mutate();
              }}
            />
          </div>
        </div>
      </TooltipProvider>

      <Sheet open={mobileSearchOpen} onOpenChange={setMobileSearchOpen}>
        <SheetContent side="top" className="border-b border-border bg-background p-4">
          <SheetTitle className="sr-only">Search dashboard</SheetTitle>
          <SearchField id="dashboard-search-mobile" />
        </SheetContent>
      </Sheet>
    </header>
  );
}


