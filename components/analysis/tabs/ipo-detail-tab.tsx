"use client";

import React from "react";
import { useExtractionResult } from "@/lib/hooks/use-extraction-result";
import { useTranslation } from "@/lib/stores/language.store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyEntity } from "@/components/shared/empty-entity";
import { SourcePageChip } from "@/components/shared/source-page-chip";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatIDR, formatNumber } from "@/lib/utils";
import { Loader2, Tags, BarChart3, Coins, Layers, Scale } from "lucide-react";

interface IPODetailTabProps {
  documentId: string;
}

export function IPODetailTab({ documentId }: IPODetailTabProps) {
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch } = useExtractionResult(documentId);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-secondary mr-2" />
        <span className="text-xs text-muted-foreground font-mono">{t.common.loading}</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-12 space-y-4">
        <p className="text-xs text-red-500 font-mono">Gagal memuat detail IPO.</p>
        <Button size="sm" onClick={() => refetch()}>{t.common.retry}</Button>
      </div>
    );
  }

  const ipo = data?.ipo_detail;

  if (!ipo) {
    return (
      <EmptyEntity
        title="Detail IPO Kosong"
        message="Informasi penawaran umum perdana tidak ditemukan dalam dokumen prospektus ini."
      />
    );
  }

  const renderSourcePages = (fieldKey: string) => {
    const pages = ipo.source_pages?.[fieldKey];
    if (!pages || !Array.isArray(pages) || pages.length === 0) return null;
    return (
      <div className="flex flex-wrap gap-1 mt-1.5">
        {pages.map((p, idx) => (
          <SourcePageChip key={idx} page={p} />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Grid of Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        
        {/* Sector */}
        <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
          <CardContent className="p-5 space-y-2">
            <div className="flex justify-between items-start">
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block">
                {t.dashboard?.ipo?.sector || "Sektor Industri"}
              </span>
              <Tags className="h-4 w-4 text-secondary/80" />
            </div>
            <p className="text-sm font-bold font-sans text-primary">
              {ipo.sector || "-"}
            </p>
            {renderSourcePages("sector")}
          </CardContent>
        </Card>

        {/* Sub Sector */}
        <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
          <CardContent className="p-5 space-y-2">
            <div className="flex justify-between items-start">
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block">
                {t.dashboard?.ipo?.subSector || "Sub-Sektor"}
              </span>
              <Tags className="h-4 w-4 text-accent/80" />
            </div>
            <p className="text-sm font-bold font-sans text-primary">
              {ipo.sub_sector || "-"}
            </p>
            {renderSourcePages("sub_sector")}
          </CardContent>
        </Card>

        {/* Shares Offered */}
        <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
          <CardContent className="p-5 space-y-2">
            <div className="flex justify-between items-start">
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block">
                {t.dashboard?.ipo?.sharesOffered || "Saham Ditawarkan"}
              </span>
              <BarChart3 className="h-4 w-4 text-secondary/80" />
            </div>
            <p className="text-lg font-bold font-mono text-primary">
              {ipo.shares_offered ? `${formatNumber(ipo.shares_offered)} Lbr` : "-"}
            </p>
            {renderSourcePages("shares_offered")}
          </CardContent>
        </Card>

        {/* Ownership Sold */}
        <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
          <CardContent className="p-5 space-y-2">
            <div className="flex justify-between items-start">
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block">
                {t.dashboard?.ipo?.ownershipSold || "Kepemilikan Dijual"}
              </span>
              <Layers className="h-4 w-4 text-secondary/80" />
            </div>
            <p className="text-lg font-bold font-mono text-primary">
              {ipo.ownership_sold_pct !== null && ipo.ownership_sold_pct !== undefined 
                ? `${ipo.ownership_sold_pct}%` 
                : "-"}
            </p>
            {renderSourcePages("ownership_sold_pct")}
          </CardContent>
        </Card>

        {/* Nominal Price */}
        <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
          <CardContent className="p-5 space-y-2">
            <div className="flex justify-between items-start">
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block">
                {t.dashboard?.ipo?.nominalPrice || "Harga Nominal"}
              </span>
              <Coins className="h-4 w-4 text-secondary/80" />
            </div>
            <p className="text-lg font-bold font-mono text-primary">
              {formatIDR(ipo.nominal_price)}
            </p>
            {renderSourcePages("nominal_price")}
          </CardContent>
        </Card>

        {/* Offering Price */}
        <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
          <CardContent className="p-5 space-y-2">
            <div className="flex justify-between items-start">
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block">
                {t.dashboard?.ipo?.offeringPrice || "Harga Penawaran"}
              </span>
              <Coins className="h-4 w-4 text-accent/80" />
            </div>
            <p className="text-lg font-bold font-mono text-primary">
              {formatIDR(ipo.offering_price)}
            </p>
            {renderSourcePages("offering_price")}
          </CardContent>
        </Card>

        {/* Final Price */}
        <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
          <CardContent className="p-5 space-y-2">
            <div className="flex justify-between items-start">
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block">
                {t.dashboard?.ipo?.finalPrice || "Harga Final"}
              </span>
              <Coins className="h-4 w-4 text-secondary/80" />
            </div>
            <p className="text-lg font-bold font-mono text-primary">
              {formatIDR(ipo.final_price)}
            </p>
            {renderSourcePages("final_price")}
          </CardContent>
        </Card>

        {/* Fairness opinion flag */}
        <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm sm:col-span-2">
          <CardContent className="p-5 space-y-3">
            <div className="flex justify-between items-start">
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block">
                {t.dashboard?.ipo?.fairness || "Pendapat Kewajaran"}
              </span>
              <Scale className="h-4 w-4 text-secondary/80" />
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge status={ipo.fairness_flag || "IDLE"} />
              <span className="text-xs text-muted-foreground">
                {ipo.fairness_flag === "IN_RANGE" && "Harga penawaran wajar berdasarkan rentang penilaian independen."}
                {ipo.fairness_flag === "BELOW" && "Harga penawaran berada di bawah rentang penilaian wajar."}
                {ipo.fairness_flag === "ABOVE" && "Harga penawaran berada di atas rentang penilaian wajar (Premium)."}
              </span>
            </div>
            {renderSourcePages("fairness_flag")}
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
