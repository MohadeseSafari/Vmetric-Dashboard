import {
  Gamepad2,
  LayoutDashboard,
  Package,
  Settings,
  Users,
  type LucideIcon
} from "lucide-react";

export type DashboardNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export const dashboardNavItems: DashboardNavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Users", href: "/dashboard/users", icon: Users },
  { label: "Products", href: "/dashboard/products", icon: Package },
  { label: "Games", href: "/dashboard/games", icon: Gamepad2 },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

export type BreadcrumbItem = {
  href: string;
  label: string;
};

const localePrefixPattern = /^\/[a-z]{2}(?=\/|$)/i;
const localeCapturePattern = /^\/([a-z]{2})(?=\/|$)/i;

export function normalizeDashboardPath(pathname: string): string {
  const cleanPath = pathname.split(/[?#]/)[0] ?? "/";
  const withoutLocalePrefix = cleanPath.replace(localePrefixPattern, "");
  const normalized = withoutLocalePrefix || "/";

  if (normalized.length > 1 && normalized.endsWith("/")) {
    return normalized.slice(0, -1);
  }

  return normalized;
}

export function isNavItemActive(pathname: string, href: string): boolean {
  const normalizedPathname = normalizeDashboardPath(pathname);
  const normalizedHref = normalizeDashboardPath(href);

  return normalizedPathname === normalizedHref || normalizedPathname.startsWith(`${normalizedHref}/`);
}

export function getLocalePrefix(pathname: string): string {
  const cleanPath = pathname.split(/[?#]/)[0] ?? "/";
  const match = cleanPath.match(localeCapturePattern);
  return match ? `/${match[1]}` : "";
}

export function localizeHref(pathname: string, href: string): string {
  const localePrefix = getLocalePrefix(pathname);
  const normalizedHref = normalizeDashboardPath(href);

  if (!localePrefix) {
    return normalizedHref;
  }

  if (normalizedHref === "/") {
    return localePrefix;
  }

  return `${localePrefix}${normalizedHref}`;
}

function formatSegment(segment: string): string {
  if (/^\d+$/.test(segment)) {
    return `#${segment}`;
  }

  return segment
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function findLabelByHref(href: string): string | null {
  const navItem = dashboardNavItems.find((item) => item.href === href);
  return navItem?.label ?? null;
}

export function getBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const normalizedPathname = normalizeDashboardPath(pathname);
  const segments = normalizedPathname.split("/").filter(Boolean);

  if (segments.length === 0) {
    return [{ href: "/dashboard", label: "Dashboard" }];
  }

  let currentHref = "";
  const breadcrumbs = segments.map((segment) => {
    currentHref = `${currentHref}/${segment}`;
    return {
      href: currentHref,
      label: findLabelByHref(currentHref) ?? formatSegment(segment),
    };
  });

  const hasDashboard = breadcrumbs.some((item) => item.href === "/dashboard");

  if (!hasDashboard) {
    return [{ href: "/dashboard", label: "Dashboard" }, ...breadcrumbs];
  }

  return breadcrumbs;
}

export function getPageTitle(pathname: string): string {
  const normalizedPathname = normalizeDashboardPath(pathname);
  const segments = normalizedPathname.split("/").filter(Boolean);
  const lastSegment = segments[segments.length - 1];
  const parentSegment = segments[segments.length - 2];

  if (lastSegment && /^\d+$/.test(lastSegment)) {
    if (parentSegment === "products") {
      return "Product Details";
    }

    if (parentSegment === "games") {
      return "Game Details";
    }

    if (parentSegment === "users") {
      return "User Details";
    }

    return "Details";
  }

  const breadcrumbs = getBreadcrumbs(pathname);
  return breadcrumbs[breadcrumbs.length - 1]?.label ?? "Dashboard";
}
