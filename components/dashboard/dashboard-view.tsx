"use client";

import React, { useState } from "react";
import { DashboardProvider } from "./dashboard-provider";
import { StatsSection } from "./stats-section/stats-section";
import { ActivityFeed } from "./activity-feed/activity-feed";
import { AnalyticsSummaryMini } from "./analytics-summary/analytics-summary-mini";
import { DocumentTable } from "./document-table/document-table";
import { DocumentOverviewSheet } from "./document-overview/document-overview-sheet";
import { CompareFloatingBar } from "@/components/analytics/compare-floating-bar";
import { ComparisonModal } from "@/components/analytics/comparison-modal";

export function DashboardView() {
  const [activeDocId, setActiveDocId] = useState<string | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const handlePreviewClick = (docId: string) => {
    setActiveDocId(docId);
    setIsSheetOpen(true);
  };

  return (
    <DashboardProvider>
      <div className="space-y-8 pb-12">
        {/* Row 1: Stats Cards */}
        <StatsSection />

        {/* Row 2: Activity Feed & Analytics Mini */}
        <div className="grid grid-cols-1 lg:grid-cols-10 gap-6 items-stretch">
          <div className="lg:col-span-6">
            <ActivityFeed />
          </div>
          <div className="lg:col-span-4">
            <AnalyticsSummaryMini />
          </div>
        </div>

        {/* Row 3: Document Table */}
        <DocumentTable onPreviewClick={handlePreviewClick} />

        {/* Quick Overview Sheet */}
        <DocumentOverviewSheet
          docId={activeDocId}
          isOpen={isSheetOpen}
          onOpenChange={setIsSheetOpen}
        />

        {/* Floating Comparison Action Bar */}
        <CompareFloatingBar />

        {/* Comparison Modal */}
        <ComparisonModal />
      </div>
    </DashboardProvider>
  );
}
