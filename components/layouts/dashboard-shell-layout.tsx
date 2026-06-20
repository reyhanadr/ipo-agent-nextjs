import React from "react";
import { DashboardSidebar } from "./dashboard-sidebar";

interface DashboardShellLayoutProps {
  children: React.ReactNode;
}

export function DashboardShellLayout({ children }: DashboardShellLayoutProps) {
  return (
    <div className="flex min-h-screen bg-background text-foreground overflow-hidden">
      {/* Sidebar */}
      <DashboardSidebar className="hidden md:flex" />

      {/* Main content viewport */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Mobile Header */}
        <header className="md:hidden flex h-16 items-center px-4 border-b border-border/40 bg-card justify-between sticky top-0 z-40">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-secondary to-accent flex items-center justify-center font-heading font-extrabold text-foreground shadow-lg shadow-secondary/20 shrink-0">
              IA
            </div>
            <span className="font-heading font-bold text-sm tracking-tight">
              IPO Agent
            </span>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1400px] mx-auto p-4 md:p-8 space-y-8">
          {children}
        </main>
      </div>
    </div>
  );
}
