import React from "react";
import { DashboardShellLayout } from "@/components/layouts/dashboard-shell-layout";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShellLayout>{children}</DashboardShellLayout>;
}
