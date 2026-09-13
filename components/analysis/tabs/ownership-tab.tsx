"use client";

import React, { useState } from "react";
import { useOwnership } from "@/lib/hooks/use-ownership";
import { useTranslation } from "@/lib/stores/language.store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { EmptyEntity } from "@/components/shared/empty-entity";
import { formatNumber } from "@/lib/utils";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";
import { Loader2, Users, ArrowRightLeft, Percent } from "lucide-react";

interface OwnershipTabProps {
  documentId: string;
}

export function OwnershipTab({ documentId }: OwnershipTabProps) {
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch } = useOwnership(documentId);
  const [snapshot, setSnapshot] = useState<"PRE_IPO" | "POST_IPO">("POST_IPO");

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
        <p className="text-xs text-red-500 font-mono">Gagal memuat struktur kepemilikan.</p>
        <Button size="sm" onClick={() => refetch()}>{t.common.retry}</Button>
      </div>
    );
  }

  const structure = data?.ownership_structure || [];
  const dilution = data?.dilution_analysis || [];

  if (structure.length === 0 && dilution.length === 0) {
    return (
      <EmptyEntity
        title="Struktur Kepemilikan Kosong"
        message="Informasi pemegang saham dan analisis dilusi tidak ditemukan dalam prospektus ini."
      />
    );
  }

  // Filter structure based on selected snapshot (PRE_IPO / POST_IPO)
  const filteredStructure = structure.filter((s) => s.snapshot === snapshot);

  // Chart data preparing (Pre vs Post % dilution comparison)
  const chartData = dilution.map((dil) => ({
    name: dil.holder_name,
    "Pre-IPO %": dil.pre_pct || 0,
    "Post-IPO %": dil.post_pct || 0,
  }));

  const renderTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border p-3 rounded-lg shadow-sm font-mono tabular-nums text-[10px] max-w-[200px]">
          <p className="font-bold text-primary mb-1">{payload[0].payload.name}</p>
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Sebelum IPO:</span>
            <span className="font-bold text-secondary">{payload[0].value.toFixed(2)}%</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Setelah IPO:</span>
            <span className="font-bold text-accent">{payload[1].value.toFixed(2)}%</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8">
      
      {/* 1. Ownership Structure Table with Toggle */}
      <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle className="text-sm font-bold flex items-center gap-2 text-primary">
              <Users className="h-4 w-4 text-secondary" />
              {t.dashboard?.ownership?.preIpo || "Struktur Kepemilikan Pemegang Saham"}
            </CardTitle>
            <CardDescription className="text-[11px]">
              Daftar pemegang saham utama beserta persentase kepemilikan.
            </CardDescription>
          </div>
          {/* Snapshot Toggle */}
          <div className="flex bg-muted/30 border border-border/40 p-1 rounded-lg w-fit">
            <button
              onClick={() => setSnapshot("PRE_IPO")}
              className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${
                snapshot === "PRE_IPO" 
                  ? "bg-secondary text-secondary-foreground shadow-sm" 
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.dashboard?.ownership?.preIpo || "Sebelum IPO"}
            </button>
            <button
              onClick={() => setSnapshot("POST_IPO")}
              className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${
                snapshot === "POST_IPO" 
                  ? "bg-secondary text-secondary-foreground shadow-sm" 
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.dashboard?.ownership?.postIpo || "Setelah IPO"}
            </button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table className="min-w-[700px] [&_th]:px-3 [&_td]:px-3 [&_th]:h-9 [&_td]:h-10 [&_th:first-child]:pl-4 [&_td:first-child]:pl-4 [&_th:last-child]:pr-4 [&_td:last-child]:pr-4 border-collapse">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="text-xs font-bold text-muted-foreground">{t.dashboard?.ownership?.holderName || "Nama Pemegang Saham"}</TableHead>
                  <TableHead className="text-xs font-bold text-muted-foreground">{t.dashboard?.ownership?.holderType || "Klasifikasi"}</TableHead>
                  <TableHead className="text-xs font-bold text-muted-foreground text-right">{t.dashboard?.ownership?.shareCount || "Jumlah Saham"}</TableHead>
                  <TableHead className="text-xs font-bold text-muted-foreground text-right">{t.dashboard?.ownership?.percentage || "Persentase"}</TableHead>
                  <TableHead className="text-xs font-bold text-muted-foreground text-center">{t.dashboard?.ownership?.source || "Referensi"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStructure.length > 0 ? (
                  filteredStructure.map((s) => (
                    <TableRow key={s.id} className="hover:bg-muted/10">
                      <TableCell className="text-xs font-bold text-foreground font-sans">{s.holder_name}</TableCell>
                      <TableCell className="text-xs text-muted-foreground font-mono text-[10px]">{s.holder_type || "-"}</TableCell>
                      <TableCell className="text-xs text-right font-mono tabular-nums text-primary">{s.share_count ? formatNumber(s.share_count) : "-"}</TableCell>
                      <TableCell className="text-xs text-right font-mono tabular-nums text-primary font-bold">
                        {s.ownership_pct !== null && s.ownership_pct !== undefined ? `${s.ownership_pct.toFixed(2)}%` : "-"}
                      </TableCell>
                      <TableCell className="text-xs text-center text-muted-foreground font-mono text-[10px]">{s.source_figure || "-"}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-6 text-xs text-muted-foreground italic">
                      Tidak ada pemegang saham tercatat untuk snapshot ini.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* 2. Dilution Impact Analysis */}
      {dilution.length > 0 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            
            {/* Dilution Bar Chart */}
            <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
              <CardHeader>
                <CardTitle className="text-sm font-bold flex items-center gap-2 text-primary">
                  <ArrowRightLeft className="h-4 w-4 text-secondary" />
                  {t.dashboard?.ownership?.dilutionTitle || "Analisis Dampak Dilusi Pemegang Saham"}
                </CardTitle>
                <CardDescription className="text-[11px]">
                  Perbandingan porsi kepemilikan sebelum vs sesudah penawaran umum perdana.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[220px] w-full" style={{ minWidth: 0 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 9 }} stroke="#e2e8f0" />
                      <YAxis tickFormatter={(val) => `${val}%`} tick={{ fill: "#64748b", fontSize: 9 }} stroke="#e2e8f0" />
                      <Tooltip content={renderTooltip} />
                      <Legend wrapperStyle={{ fontSize: 9 }} />
                      <Bar dataKey="Pre-IPO %" fill="#0ea5e9" maxBarSize={30} radius={[3, 3, 0, 0]} />
                      <Bar dataKey="Post-IPO %" fill="#10b981" maxBarSize={30} radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Dilution Analysis Table */}
            <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
              <CardHeader>
                <CardTitle className="text-sm font-bold flex items-center gap-2 text-primary">
                  <Percent className="h-4 w-4 text-accent" />
                  Analisis Dilusi Detail
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table className="min-w-[500px] [&_th]:px-3 [&_td]:px-3 [&_th]:h-9 [&_td]:h-10 [&_th:first-child]:pl-4 [&_td:first-child]:pl-4 [&_th:last-child]:pr-4 [&_td:last-child]:pr-4 border-collapse">
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="text-xs font-bold text-muted-foreground">Pemegang Saham</TableHead>
                      <TableHead className="text-xs font-bold text-muted-foreground text-right">{t.dashboard?.ownership?.prePct || "Pre-IPO %"}</TableHead>
                      <TableHead className="text-xs font-bold text-muted-foreground text-right">{t.dashboard?.ownership?.postPct || "Post-IPO %"}</TableHead>
                      <TableHead className="text-xs font-bold text-muted-foreground text-right">{t.dashboard?.ownership?.dilutionPct || "Dilusi %"}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dilution.map((dil, idx) => (
                      <TableRow key={idx} className="hover:bg-muted/10">
                        <TableCell className="text-xs font-bold text-foreground font-sans">{dil.holder_name}</TableCell>
                        <TableCell className="text-xs text-right font-mono tabular-nums text-primary">
                          {dil.pre_pct !== null && dil.pre_pct !== undefined ? `${dil.pre_pct.toFixed(2)}%` : "-"}
                        </TableCell>
                        <TableCell className="text-xs text-right font-mono tabular-nums text-primary">
                          {dil.post_pct !== null && dil.post_pct !== undefined ? `${dil.post_pct.toFixed(2)}%` : "-"}
                        </TableCell>
                        <TableCell className="text-xs text-right font-mono tabular-nums text-red-500 font-bold">
                          {dil.dilution_pct !== null && dil.dilution_pct !== undefined ? `${dil.dilution_pct.toFixed(2)}%` : "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

          </div>
        </div>
      )}

    </div>
  );
}
