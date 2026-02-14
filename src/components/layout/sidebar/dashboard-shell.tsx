"use client";

import { useState, type ReactNode } from "react";
import Header from "@/src/components/layout/header/header";
import Sidebar from "@/src/components/layout/sidebar/sidebar";
import { useSidebarState } from "@/src/components/layout/sidebar/use-sidebar-state";

type DashboardShellProps = {
  children: ReactNode;
};

export default function DashboardShell({ children }: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isCollapsed, toggleCollapsed } = useSidebarState();

  return (
    <div className="h-dvh min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,rgba(132,88,253,0.14),transparent_42%),linear-gradient(rgb(var(--bg)),rgb(var(--bg)))]">
      <div className="flex h-full">
        <Sidebar collapsed={isCollapsed} mobileOpen={mobileOpen} onMobileOpenChange={setMobileOpen} />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <Header isCollapsed={isCollapsed} onToggleSidebar={toggleCollapsed} onOpenMobileSidebar={() => setMobileOpen(true)} />
          <main className="dashboard-content-scroll flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
            <div className="mx-auto w-full max-w-7xl">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
