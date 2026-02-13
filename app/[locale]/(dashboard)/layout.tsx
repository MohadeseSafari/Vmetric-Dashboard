import type { ReactNode } from "react";
import DashboardShell from "@/src/components/layout/sidebar/dashboard-shell";

export default function LocalizedDashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}

