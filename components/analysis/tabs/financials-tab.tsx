"use client";

import React from "react";
import { useFinancials } from "@/lib/hooks/use-financials";
import { useTranslation } from "@/lib/stores/language.store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { EmptyEntity } from "@/components/shared/empty-entity";
import { SourcePageChip, SourcePageChips } from "@/components/shared/source-page-chip";
import { formatIDR, formatIDRCompact } from "@/lib/utils";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { Loader2, TrendingUp, PieChart as PieIcon, Table as TableIcon } from "lucide-react";

interface FinancialsTabProps {
  documentId: string;
}

export function FinancialsTab({ documentId }: FinancialsTabProps) {
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch } = useFinancials(documentId);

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
        <p className="text-xs text-red-500 font-mono">Gagal memuat informasi finansial.</p>
        <Button size="sm" onClick={() => refetch()}>{t.common.retry}</Button>
      </div>
    );
  }

  const statements = data?.financial_statement || [];
  const allocations = data?.fund_allocation || [];

  if (statements.length === 0 && allocations.length === 0) {
    return (
      <EmptyEntity
        title="Informasi Finansial Kosong"
        message="Data laporan keuangan dan alokasi dana tidak ditemukan dalam dokumen prospektus ini."
      />
    );
  }

  // Reverse statements to show in chronological order for the chart (oldest to newest)
  const chartData = [...statements].reverse().map((st) => ({
    period: st.period_label || "-",
    Revenue: st.revenue || 0,
    NetProfit: st.net_profit || 0,
  }));

  // Define Recharts Color Palette matching FinTech style
  const CHART_COLORS = ["#0ea5e9", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899"];

  // Custom tooltips for currency values
  const renderChartTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border p-3 rounded-lg shadow-sm font-mono tabular-nums text-[10px] space-y-1">
          <p className="font-bold text-primary mb-1">{payload[0].payload.period}</p>
          {payload.map((pld: any, idx: number) => (
            <div key={idx} className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: pld.color }} />
              <span className="text-muted-foreground">{pld.name === "Revenue" ? "Pendapatan" : "Laba Bersih"}:</span>
              <span className="font-bold text-primary">{formatIDRCompact(pld.value)}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const renderPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0];
      return (
        <div className="bg-card border border-border p-3 rounded-lg shadow-sm font-mono tabular-nums text-[10px] max-w-[240px]">
          <p className="font-bold text-primary leading-normal mb-1">{dataPoint.name}</p>
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Persentase:</span>
            <span className="font-bold text-primary">{dataPoint.value.toFixed(1)}%</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Nominal:</span>
            <span className="font-bold text-primary">{formatIDRCompact(dataPoint.payload.nominal)}</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8">
      
      {/* 1. Historical Financial Statements */}
      {statements.length > 0 && (
        <div className="space-y-6">
          {/* Trend Chart */}
          <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm font-bold flex items-center gap-2 text-primary">
                <TrendingUp className="h-4 w-4 text-secondary" />
                {t.dashboard?.financials?.trendChart || "Tren Pendapatan & Laba Bersih"}
              </CardTitle>
              <CardDescription className="text-[11px]">
                Visualisasi pertumbuhan pendapatan vs margin laba bersih historis.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[260px] w-full" style={{ minWidth: 0 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="period" tick={{ fill: "#64748b", fontSize: 10 }} stroke="#e2e8f0" />
                    <YAxis 
                      tickFormatter={(val) => formatIDRCompact(val).replace("Rp ", "")} 
                      tick={{ fill: "#64748b", fontSize: 9 }}
                      stroke="#e2e8f0"
                    />
                    <Tooltip content={renderChartTooltip} />
                    <Legend wrapperStyle={{ fontSize: 10 }} />
                    <Bar dataKey="Revenue" name="Revenue" fill="#0ea5e9" radius={[4, 4, 0, 0]} maxBarSize={40} />
                    <Line type="monotone" dataKey="NetProfit" name="Net Profit" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Statement Table */}
          <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm font-bold flex items-center gap-2 text-primary">
                <TableIcon className="h-4 w-4 text-secondary" />
                {t.dashboard?.financials?.statementTitle || "Laporan Keuangan Historis"}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                 <Table className="min-w-[800px] [&_th]:px-3 [&_td]:px-3 [&_th]:h-9 [&_td]:h-10 [&_th:first-child]:pl-4 [&_td:first-child]:pl-4 [&_th:last-child]:pr-4 [&_td:last-child]:pr-4 border-collapse">
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="text-xs font-bold text-muted-foreground w-[120px]">Periode</TableHead>
                      <TableHead className="text-xs font-bold text-muted-foreground text-right">{t.dashboard?.financials?.revenue || "Pendapatan Usaha"}</TableHead>
                      <TableHead className="text-xs font-bold text-muted-foreground text-right">{t.dashboard?.financials?.grossProfit || "Laba Kotor"}</TableHead>
                      <TableHead className="text-xs font-bold text-muted-foreground text-right">{t.dashboard?.financials?.netProfit || "Laba Bersih"}</TableHead>
                      <TableHead className="text-xs font-bold text-muted-foreground text-right">{t.dashboard?.financials?.dividend || "Dividen"}</TableHead>
                      <TableHead className="text-xs font-bold text-muted-foreground text-center">Ref</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {statements.map((st) => (
                      <TableRow key={st.id} className="hover:bg-muted/10">
                        <TableCell className="text-xs font-bold text-foreground font-sans">{st.period_label}</TableCell>
                        <TableCell className="text-xs text-right font-mono tabular-nums text-primary">{formatIDR(st.revenue)}</TableCell>
                        <TableCell className="text-xs text-right font-mono tabular-nums text-primary">{formatIDR(st.gross_profit)}</TableCell>
                        <TableCell className="text-xs text-right font-mono tabular-nums text-primary">{formatIDR(st.net_profit)}</TableCell>
                        <TableCell className="text-xs text-right font-mono tabular-nums text-primary">{formatIDR(st.dividend)}</TableCell>
                        <TableCell className="text-center align-middle">
                          <div className="flex flex-col items-center gap-1 justify-center">
                            <SourcePageChips pages={st.source_pages?.revenue} />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 2. IPO Proceeds Fund Allocation */}
      {allocations.length > 0 && (
        <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-bold flex items-center gap-2 text-primary">
              <PieIcon className="h-4 w-4 text-accent" />
              {t.dashboard?.financials?.allocationTitle || "Rencana Penggunaan Dana IPO"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              
              {/* Pie Chart Area */}
              <div className="flex justify-center h-[220px]" style={{ minWidth: 0 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={allocations}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="percentage"
                      nameKey="purpose"
                    >
                      {allocations.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={renderPieTooltip} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Allocation Legend / List */}
              <div className="space-y-4">
                {allocations.map((alloc, idx) => (
                  <div key={alloc.id} className="flex items-start gap-3 p-3 rounded-lg border border-border/20 bg-muted/10">
                    <span 
                      className="w-3 h-3 rounded-full mt-1 shrink-0" 
                      style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }} 
                    />
                    <div className="space-y-1 flex-1">
                      <p className="text-xs font-semibold text-foreground leading-normal">{alloc.purpose}</p>
                      <div className="flex justify-between items-center text-[10px] text-muted-foreground font-mono">
                        <span>Nominal: <strong className="text-foreground">{formatIDR(alloc.nominal)}</strong></span>
                        <span className="font-bold text-secondary bg-secondary/5 border border-secondary/15 px-1.5 py-0.5 rounded">
                          {alloc.percentage}%
                        </span>
                      </div>
                      <SourcePageChips pages={alloc.source_pages?.purpose} className="mt-1" />
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </CardContent>
        </Card>
      )}

    </div>
  );
}
