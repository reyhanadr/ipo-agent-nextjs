"use client";

import React from "react";
import { useValuation } from "@/lib/hooks/use-valuation";
import { useTranslation } from "@/lib/stores/language.store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { EmptyEntity } from "@/components/shared/empty-entity";
import { SourcePageChip, SourcePageChips } from "@/components/shared/source-page-chip";
import { formatIDR, formatNumber } from "@/lib/utils";
import { Loader2, Calculator, Info, ShieldCheck } from "lucide-react";

interface ValuationTabProps {
  documentId: string;
}

export function ValuationTab({ documentId }: ValuationTabProps) {
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch } = useValuation(documentId);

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
        <p className="text-xs text-red-500 font-mono">Gagal memuat metrik valuasi.</p>
        <Button size="sm" onClick={() => refetch()}>{t.common.retry}</Button>
      </div>
    );
  }

  const metric = data?.valuation_metric;

  if (!metric) {
    return (
      <EmptyEntity
        title="Metrik Valuasi Kosong"
        message="Data analisis metrik valuasi fundamental tidak ditemukan dalam dokumen prospektus ini."
      />
    );
  }

  const renderSourcePages = (fieldKey: string) => {
    const pages = metric.source_pages?.[fieldKey];
    if (pages === null || pages === undefined) return null;
    return (
      <div className="flex flex-wrap gap-1 mt-1.5">
        <SourcePageChips pages={pages} />
      </div>
    );
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Valuation Ratio Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* PER */}
        <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
          <CardContent className="p-5 space-y-1">
            <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block">
              {t.dashboard?.valuation?.per || "Price to Earnings (PER)"}
            </span>
            <p className="text-2xl font-black font-mono text-secondary">
              {metric.per !== null && metric.per !== undefined ? `${metric.per.toFixed(2)}x` : "-"}
            </p>
            {renderSourcePages("per")}
          </CardContent>
        </Card>

        {/* PBV */}
        <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
          <CardContent className="p-5 space-y-1">
            <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block">
              {t.dashboard?.valuation?.pbv || "Price to Book Value (PBV)"}
            </span>
            <p className="text-2xl font-black font-mono text-secondary">
              {metric.pbv !== null && metric.pbv !== undefined ? `${metric.pbv.toFixed(2)}x` : "-"}
            </p>
            {renderSourcePages("pbv")}
          </CardContent>
        </Card>

        {/* DER */}
        <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
          <CardContent className="p-5 space-y-1">
            <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block">
              {t.dashboard?.valuation?.der || "Debt to Equity (DER)"}
            </span>
            <p className="text-2xl font-black font-mono text-secondary">
              {metric.der !== null && metric.der !== undefined ? `${metric.der.toFixed(2)}x` : "-"}
            </p>
            {renderSourcePages("der")}
          </CardContent>
        </Card>

        {/* Market Cap */}
        <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
          <CardContent className="p-5 space-y-1">
            <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block">
              {t.dashboard?.valuation?.marketCap || "Kapitalisasi Pasar"}
            </span>
            <p className="text-lg font-bold font-mono text-accent truncate pt-1">
              {formatIDR(metric.market_cap)}
            </p>
            {renderSourcePages("market_cap")}
          </CardContent>
        </Card>

      </div>

      {/* 2. Calculation Raw Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Input Details */}
        <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm md:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm font-bold flex items-center gap-2 text-primary">
              <Calculator className="h-4 w-4 text-secondary" />
              {t.dashboard?.valuation?.inputsTitle || "Input Perhitungan (Data Mentah)"}
            </CardTitle>
            <CardDescription className="text-[11px]">
              Parameter keuangan yang diekstrak langsung dari prospektus dan digunakan sebagai penyusun rasio di atas.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table className="min-w-[500px] [&_td]:px-3 [&_td]:h-10 [&_td:first-child]:pl-4 [&_td:last-child]:pr-4 border-collapse">
              <TableBody>
                <TableRow className="hover:bg-muted/10">
                  <TableCell className="text-xs font-semibold text-muted-foreground">
                    {t.dashboard?.valuation?.equity || "Total Ekuitas"}
                  </TableCell>
                  <TableCell className="text-xs font-mono tabular-nums text-right text-primary font-bold">
                    {formatIDR(metric.calc_inputs?.equity)}
                  </TableCell>
                </TableRow>
                <TableRow className="hover:bg-muted/10">
                  <TableCell className="text-xs font-semibold text-muted-foreground">
                    {t.dashboard?.valuation?.netProfit || "Laba Bersih"}
                  </TableCell>
                  <TableCell className="text-xs font-mono tabular-nums text-right text-primary font-bold">
                    {formatIDR(metric.calc_inputs?.net_profit)}
                  </TableCell>
                </TableRow>
                <TableRow className="hover:bg-muted/10">
                  <TableCell className="text-xs font-semibold text-muted-foreground">
                    {t.dashboard?.valuation?.debt || "Total Liabilitas (Utang)"}
                  </TableCell>
                  <TableCell className="text-xs font-mono tabular-nums text-right text-primary font-bold">
                    {formatIDR(metric.calc_inputs?.total_debt)}
                  </TableCell>
                </TableRow>
                <TableRow className="hover:bg-muted/10">
                  <TableCell className="text-xs font-semibold text-muted-foreground">
                    {t.dashboard?.valuation?.sharesOutstanding || "Saham Beredar"}
                  </TableCell>
                  <TableCell className="text-xs font-mono tabular-nums text-right text-primary font-bold">
                    {metric.calc_inputs?.shares_outstanding ? `${formatNumber(metric.calc_inputs.shares_outstanding)} Lbr` : "-"}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
            </div>
          </CardContent>
        </Card>

        {/* Verification Info */}
        <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm flex flex-col justify-between">
          <CardContent className="p-5 flex-1 flex flex-col justify-center text-center space-y-4">
            <div className="p-3 bg-accent/15 text-accent rounded-full w-fit mx-auto">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-foreground">Kalkulasi Terverifikasi</h4>
              <p className="text-[10px] text-muted-foreground leading-normal max-w-[200px] mx-auto">
                Seluruh rasio valuasi dihitung secara terprogram oleh agen AI tanpa modifikasi manual.
              </p>
            </div>
            <div className="text-[10px] text-muted-foreground font-mono bg-muted/20 border border-border/30 rounded p-2">
              {t.dashboard?.valuation?.computedBy || "Dihitung oleh:"}{" "}
              <span className="font-bold text-foreground uppercase tracking-wider">Agen AI Evaluator</span>
            </div>
          </CardContent>
        </Card>

      </div>

    </div>
  );
}
