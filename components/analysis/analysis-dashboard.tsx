"use client";

import React, { useState, useEffect } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useTranslation } from "@/lib/stores/language.store";
import { useAnomalies } from "@/lib/hooks/use-anomalies";
import { useRecommendation } from "@/lib/hooks/use-recommendation";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";

// Import Select components for Mobile Navigation
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Import all sub-tab components
import { CompanyProfileTab } from "./tabs/company-profile-tab";
import { IPODetailTab } from "./tabs/ipo-detail-tab";
import { FinancialsTab } from "./tabs/financials-tab";
import { ValuationTab } from "./tabs/valuation-tab";
import { OwnershipTab } from "./tabs/ownership-tab";
import { AffiliatesTab } from "./tabs/affiliates-tab";
import { RecommendationTab } from "./tabs/recommendation-tab";
import { ScenariosTab } from "./tabs/scenarios-tab";
import { AnomaliesTab } from "./tabs/anomalies-tab";
import { EvidenceTab } from "./tabs/evidence-tab";
import { FullReportTab } from "./tabs/full-report-tab";

// Import Lucide icons
import {
  Building2,
  TrendingUp,
  LineChart,
  Calculator,
  Users,
  GitFork,
  Award,
  Milestone,
  AlertTriangle,
  ShieldCheck,
  FileText,
  MessageSquare,
} from "lucide-react";

interface AnalysisDashboardProps {
  documentId: string;
}

type TabKey =
  | "profile"
  | "ipo"
  | "financials"
  | "valuation"
  | "ownership"
  | "affiliates"
  | "recommendation"
  | "scenarios"
  | "anomalies"
  | "evidence"
  | "report";

export function AnalysisDashboard({ documentId }: AnalysisDashboardProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<string>("profile");
  const [visitedTabs, setVisitedTabs] = useState<Record<string, boolean>>({
    profile: true,
  });

  const [orientation, setOrientation] = useState<"horizontal" | "vertical">("vertical");

  // Track window resizing to set responsive orientation
  useEffect(() => {
    const handleResize = () => {
      setOrientation(window.innerWidth < 768 ? "horizontal" : "vertical");
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Fetch anomalies for badge count in sidebar
  const { data: anomaliesData } = useAnomalies(documentId);
  const anomaliesCount = anomaliesData?.anomalies?.length || 0;

  // Fetch recommendation for status dot in sidebar
  const { data: recData } = useRecommendation(documentId);
  const recStatus = recData?.review_status; // "PENDING", "APPROVED", "OVERRIDDEN"

  const handleTabChange = (value: string | null) => {
    if (!value) return;
    setVisitedTabs((prev) => ({ ...prev, [value]: true }));
    setActiveTab(value);
  };

  // Define tab configuration with labels, icons, groups, and badges
  const tabConfigs = [
    {
      group: "profile",
      groupLabel: "Ringkasan & Profil",
      items: [
        {
          key: "profile",
          label: t.dashboard?.tabs?.profile || "Profil Perusahaan",
          icon: <Building2 className="h-3.5 w-3.5" />,
          component: <CompanyProfileTab documentId={documentId} />,
        },
        {
          key: "ipo",
          label: t.dashboard?.tabs?.ipo || "Detail IPO",
          icon: <TrendingUp className="h-3.5 w-3.5" />,
          component: <IPODetailTab documentId={documentId} />,
        },
      ],
    },
    {
      group: "financials",
      groupLabel: "Keuangan & Valuasi",
      items: [
        {
          key: "financials",
          label: t.dashboard?.tabs?.financials || "Informasi Finansial",
          icon: <LineChart className="h-3.5 w-3.5" />,
          component: <FinancialsTab documentId={documentId} />,
        },
        {
          key: "valuation",
          label: t.dashboard?.tabs?.valuation || "Metrik Valuasi",
          icon: <Calculator className="h-3.5 w-3.5" />,
          component: <ValuationTab documentId={documentId} />,
        },
      ],
    },
    {
      group: "structure",
      groupLabel: "Struktur & Hubungan",
      items: [
        {
          key: "ownership",
          label: t.dashboard?.tabs?.ownership || "Struktur Kepemilikan",
          icon: <Users className="h-3.5 w-3.5" />,
          component: <OwnershipTab documentId={documentId} />,
        },
        {
          key: "affiliates",
          label: t.dashboard?.tabs?.affiliates || "Informasi Afiliasi",
          icon: <GitFork className="h-3.5 w-3.5" />,
          component: <AffiliatesTab documentId={documentId} />,
        },
      ],
    },
    {
      group: "decision",
      groupLabel: "Rekomendasi & Risiko",
      items: [
        {
          key: "recommendation",
          label: t.dashboard?.tabs?.recommendation || "Rekomendasi AI & HITL",
          icon: <Award className="h-3.5 w-3.5" />,
          component: <RecommendationTab documentId={documentId} />,
          badge: recStatus ? (
            <span
              className={`h-2 w-2 rounded-full shrink-0 ${
                recStatus === "APPROVED"
                  ? "bg-accent shadow-sm shadow-accent/50"
                  : recStatus === "OVERRIDDEN"
                  ? "bg-sky-500 shadow-sm shadow-sky-500/50"
                  : "bg-amber-500 shadow-sm shadow-amber-500/50 animate-pulse"
              }`}
            />
          ) : null,
        },
        {
          key: "scenarios",
          label: t.dashboard?.tabs?.scenarios || "Skenario Proyeksi",
          icon: <Milestone className="h-3.5 w-3.5" />,
          component: <ScenariosTab documentId={documentId} />,
        },
        {
          key: "anomalies",
          label: t.dashboard?.tabs?.anomalies || "Anomali & Red Flags",
          icon: <AlertTriangle className="h-3.5 w-3.5" />,
          component: <AnomaliesTab documentId={documentId} />,
          badge: anomaliesCount > 0 ? (
            <Badge
              variant="destructive"
              className="h-4 min-w-4 px-1 flex items-center justify-center text-[9px] font-bold bg-red-500 text-white font-mono scale-90"
            >
              {anomaliesCount}
            </Badge>
          ) : null,
        },
      ],
    },
    {
      group: "audit",
      groupLabel: "Audit & Laporan",
      items: [
        {
          key: "evidence",
          label: t.dashboard?.tabs?.evidence || "Grounding Evidence",
          icon: <ShieldCheck className="h-3.5 w-3.5" />,
          component: <EvidenceTab documentId={documentId} />,
        },
        {
          key: "report",
          label: t.dashboard?.tabs?.report || "Laporan Lengkap",
          icon: <FileText className="h-3.5 w-3.5" />,
          component: <FullReportTab documentId={documentId} />,
        },
      ],
    },
  ];

  // Flat array of all tab items for easier lookup
  const allTabItems = tabConfigs.flatMap((group) => group.items);
  const currentActiveItem = allTabItems.find((item) => item.key === activeTab) || allTabItems[0];

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* 1. Mobile Dropdown Navigation (visible only on small screens) */}
      <div className="md:hidden w-full flex flex-col gap-2.5 p-4 bg-card/60 backdrop-blur-md border border-border/40 rounded-2xl shadow-sm no-print shrink-0">
        <div className="flex items-center justify-between">
          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider font-mono">
            Navigasi Analisis
          </label>
          <Link href={`/documents/${documentId}/ask`} className="text-[11px] font-bold text-secondary flex items-center gap-1 cursor-pointer">
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Tanya Dokumen (RAG)</span>
          </Link>
        </div>
        <Select value={activeTab} onValueChange={handleTabChange}>
          <SelectTrigger className="w-full h-10 border-border/40 bg-background/50 hover:bg-muted/10 font-medium text-xs rounded-xl flex items-center justify-between px-3">
            <SelectValue>
              <span className="flex items-center gap-2 text-foreground">
                {currentActiveItem.icon}
                <span>{currentActiveItem.label}</span>
              </span>
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="max-h-80 overflow-y-auto bg-popover border border-border/40 rounded-xl shadow-lg">
            {tabConfigs.map((group) => (
              <React.Fragment key={group.group}>
                <div className="px-2.5 py-1 text-[9px] font-extrabold text-muted-foreground/60 uppercase tracking-wider font-mono bg-muted/5">
                  {group.groupLabel}
                </div>
                {group.items.map((item) => (
                  <SelectItem
                    key={item.key}
                    value={item.key}
                    className="flex items-center gap-2 text-xs font-semibold py-2 px-3 rounded-lg focus:bg-muted/20"
                  >
                    <span className="flex items-center gap-2">
                      {item.icon}
                      <span>{item.label}</span>
                    </span>
                  </SelectItem>
                ))}
              </React.Fragment>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* 2. Responsive Tabs Layout */}
      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        orientation={orientation}
        className="w-full flex flex-col md:flex-row gap-6 md:items-start flex-1 min-h-0"
      >
        {/* Desktop Sidebar Navigation (hidden on mobile, hidden during printing) */}
        <div className="hidden md:flex md:flex-col w-full md:w-64 lg:w-72 shrink-0 z-20 no-print h-full overflow-hidden">
          <div className="rounded-xl border border-border bg-card p-3 space-y-4 shadow-none flex flex-col h-full overflow-hidden">
            {/* Header branding in sidebar */}
            <div className="px-2 py-1 border-b border-border pb-3.5 space-y-3 shrink-0">
              <div>
                <h3 className="text-sm font-extrabold text-foreground font-heading tracking-wide">
                  Analisis Prospektus
                </h3>
                <p className="text-[10px] text-muted-foreground font-mono mt-0.5">
                  Multi-Agent AI Analysis Engine
                </p>
              </div>
              <Link href={`/documents/${documentId}/ask`} passHref>
                <Button className="w-full text-xs bg-secondary hover:bg-secondary/90 text-secondary-foreground flex items-center justify-center gap-2 cursor-pointer font-bold h-9 rounded-lg shadow-sm [&_svg]:size-4">
                  <MessageSquare className="h-4 w-4" />
                  <span>Tanya Dokumen (RAG)</span>
                </Button>
              </Link>
            </div>

            {/* Sidebar list items */}
            <TabsList
              variant="line"
              className="w-full flex flex-col gap-3 items-stretch h-fit bg-transparent overflow-y-auto flex-1 min-h-0"
            >
              {tabConfigs.map((group) => (
                <div key={group.group} className="space-y-1">
                  <span className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-wider block px-2.5 py-1 font-mono">
                    {group.groupLabel}
                  </span>
                  <div className="flex flex-col gap-0.5">
                    {group.items.map((item) => {
                      const isActive = activeTab === item.key;
                      return (
                        <TabsTrigger
                          key={item.key}
                          value={item.key}
                          className={`w-full justify-between items-center gap-2 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-transparent transition-colors outline-none
                            hover:bg-muted/60 hover:text-foreground
                            data-active:bg-muted data-active:text-foreground data-active:font-semibold
                            [&_svg]:size-4 [&_svg]:shrink-0
                            ${isActive ? "text-foreground font-semibold" : "text-muted-foreground"}`}
                        >
                          <span className="flex items-center gap-2">
                            {React.cloneElement(item.icon, {
                              className: isActive ? "text-secondary" : "text-muted-foreground/75",
                            })}
                            <span className="truncate">{item.label}</span>
                          </span>
                          {"badge" in item && item.badge ? item.badge : null}
                        </TabsTrigger>
                      );
                    })}
                  </div>
                </div>
              ))}
            </TabsList>
          </div>
        </div>

        {/* Content Container (Full width, adapts to print layout) */}
        <div className="flex-1 min-w-0 w-full animate-in fade-in-50 duration-350 h-full overflow-y-auto">
          {allTabItems.map((item) => (
            <TabsContent
              key={item.key}
              value={item.key}
              className="outline-none w-full border-none p-0 m-0"
            >
              {visitedTabs[item.key as TabKey] ? item.component : null}
            </TabsContent>
          ))}
        </div>
      </Tabs>
    </div>
  );
}
