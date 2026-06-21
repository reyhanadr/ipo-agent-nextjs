"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "@/lib/stores/language.store";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  UploadCloud,
  BarChart3,
  Globe,
  BookOpen,
  Lock,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DashboardSidebarProps {
  className?: string;
}

export function DashboardSidebar({ className }: DashboardSidebarProps) {
  const pathname = usePathname();
  const { t, language, setLanguage } = useTranslation();

  const toggleLanguage = () => {
    setLanguage(language === "id" ? "en" : "id");
  };

  const navItems: Array<{
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    active: boolean;
    disabled?: boolean;
    phase6?: boolean;
  }> = [
    {
      href: "/dashboard",
      label: t.mainDashboard?.title || "Command Center",
      icon: LayoutDashboard,
      active: pathname.startsWith("/dashboard"),
    },
    {
      href: "/analytics",
      label: t.analytics?.title || "Analytics",
      icon: BarChart3,
      active: pathname.startsWith("/analytics"),
    },
    {
      href: "/document",
      label: t.upload?.title || "Upload Prospectus",
      icon: UploadCloud,
      active: pathname === "/document",
    },
  ];

  return (
    <aside
      className={cn(
        "flex flex-col h-screen w-64 bg-card border-r border-border/40 text-foreground shrink-0 sticky top-0 z-40 transition-all duration-300",
        className
      )}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center px-6 border-b border-border/40 gap-2.5">
        <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-secondary to-accent flex items-center justify-center font-heading font-extrabold text-foreground shadow-lg shadow-secondary/20 shrink-0">
          IA
        </div>
        <div className="flex flex-col">
          <span className="font-heading font-bold text-sm leading-none tracking-tight">
            IPO Agent
          </span>
          <span className="text-[10px] text-muted-foreground mt-0.5">
            Command Center
          </span>
        </div>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 py-6 px-4 space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          if (item.disabled) {
            return (
              <div
                key={item.label}
                className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-xs font-medium text-muted-foreground/50 cursor-not-allowed select-none bg-muted/5 border border-transparent"
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </div>
                {item.phase6 && (
                  <span className="flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border/20 font-mono">
                    <Lock className="h-2.5 w-2.5" />
                    P6
                  </span>
                )}
              </div>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors border",
                item.active
                  ? "bg-secondary/15 border-secondary/20 text-secondary"
                  : "text-muted-foreground border-transparent hover:bg-muted/10 hover:text-foreground"
              )}
            >
              <Icon className={cn("h-4 w-4 shrink-0", item.active ? "text-secondary" : "text-muted-foreground")} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Sidebar Footer Controls */}
      <div className="p-4 border-t border-border/40 space-y-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleLanguage}
          className="w-full justify-start gap-3 text-xs text-muted-foreground hover:text-foreground hover:bg-muted/10"
        >
          <Globe className="h-4 w-4 text-muted-foreground shrink-0" />
          <span>{language === "id" ? "Bahasa Indonesia" : "English"}</span>
        </Button>

        <Link
          href="/styleguide"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/10"
        >
          <BookOpen className="h-4 w-4 text-muted-foreground shrink-0" />
          <span>{t.common?.styleguide || "Style Guide"}</span>
        </Link>
      </div>
    </aside>
  );
}
