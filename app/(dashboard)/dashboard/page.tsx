import { Metadata } from "next";
import { Suspense } from "react";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { StatsSkeleton } from "@/components/dashboard/stats-section/stats-skeleton";

export const metadata: Metadata = {
  title: "Dashboard — IPO Agent Command Center",
};

export default function DashboardPage() {
  return (
    <Suspense fallback={<StatsSkeleton />}>
      <DashboardView />
    </Suspense>
  );
}
