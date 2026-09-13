"use client";

import React from "react";
import { useFullReport } from "@/lib/hooks/use-full-report";
import { useTranslation } from "@/lib/stores/language.store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyEntity } from "@/components/shared/empty-entity";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatIDR, formatNumber } from "@/lib/utils";
import { Loader2, Printer, Award, FileText, AlertTriangle, ShieldCheck, TrendingUp, Users } from "lucide-react";

interface FullReportTabProps {
  documentId: string;
}

export function FullReportTab({ documentId }: FullReportTabProps) {
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch } = useFullReport(documentId);

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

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
        <p className="text-xs text-red-500 font-mono">Gagal memuat laporan lengkap.</p>
        <Button size="sm" onClick={() => refetch()}>{t.common.retry}</Button>
      </div>
    );
  }

  if (!data) {
    return (
      <EmptyEntity
        title="Laporan Lengkap Kosong"
        message="Tidak dapat menyusun laporan terpadu karena data ekstraksi belum lengkap."
      />
    );
  }

  const {
    company_profile: cp,
    ipo_detail: ipo,
    financial_statement: fin,
    fund_allocation: alloc,
    valuation_metric: val,
    affiliate_relation: aff,
    ownership_structure: own,
    anomalies: anom,
    recommendation: rec,
    disclaimer
  } = data;

  return (
    <div className="space-y-8 print-full-width">
      
      {/* CSS print override rules */}
      <style jsx global>{`
        @media print {
          /* Hide all non-printable elements */
          header, 
          nav, 
          button, 
          .no-print, 
          [role="tablist"], 
          .sticky {
            display: none !important;
          }
          
          /* Set body styles */
          body {
            background-color: #ffffff !important;
            background: #ffffff !important;
            color: #000000 !important;
            font-size: 11pt !important;
            margin: 1.5cm !important;
            padding: 0 !important;
          }

          /* Force full container widths */
          .print-full-width {
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
          }

          /* Break pages logically */
          .print-break-after {
            page-break-after: always !important;
          }

          /* Format printable cards */
          .print-card {
            border: 1px solid #e2e8f0 !important;
            background: #ffffff !important;
            box-shadow: none !important;
            margin-bottom: 2.5cm !important;
            page-break-inside: avoid !important;
          }

          /* General typography adjustments */
          h1, h2, h3, h4 {
            color: #000000 !important;
            page-break-after: avoid !important;
          }
          
          table {
            page-break-inside: auto !important;
          }
          tr {
            page-break-inside: avoid !important;
            page-break-after: auto !important;
          }
        }
      `}</style>

      {/* Printable Header & Action Button */}
      <div className="flex items-center justify-between gap-4 border-b border-border/40 pb-4 no-print">
        <div>
          <h3 className="text-sm font-bold text-foreground">
            {t.dashboard?.report?.title || "Laporan Analisis Prospektus IPO Terpadu"}
          </h3>
          <p className="text-[10px] text-muted-foreground font-mono">
            ID Dokumen: {documentId}
          </p>
        </div>
        <Button 
          onClick={handlePrint}
          size="sm"
          className="text-xs bg-secondary text-secondary-foreground hover:bg-secondary/90 flex items-center gap-1.5"
        >
          <Printer className="h-3.5 w-3.5" />
          {t.dashboard?.report?.printBtn || "Cetak Laporan (PDF)"}
        </Button>
      </div>

      <div className="space-y-8">
        
        {/* SECTION 1: AI RECOMMENDATION */}
        {rec && (
          <Card className="bg-card border border-border rounded-xl print-card">
            <CardHeader className="border-b border-border">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xs font-bold flex items-center gap-2 text-foreground">
                  <Award className="h-4 w-4 text-secondary" />
                  REKOMENDASI INVESTASI AI
                </CardTitle>
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-[10px] text-muted-foreground font-bold uppercase">Status Ulasan:</span>
                  <StatusBadge status={rec.review_status} />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2 p-3 bg-muted/30 border border-border rounded-xl">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Keputusan Akhir:</span>
                <StatusBadge status={rec.decision || "IDLE"} />
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-muted-foreground uppercase block">Ringkasan Analisis</span>
                <p className="text-xs text-foreground/90 leading-relaxed font-sans">{rec.summary}</p>
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-muted-foreground uppercase block">Catatan Pertimbangan</span>
                <p className="text-xs text-foreground/80 leading-relaxed font-sans whitespace-pre-line">{rec.reasoning}</p>
              </div>
              {rec.reviewed_by && (
                <div className="text-[9px] text-muted-foreground font-mono">
                  Ditinjau oleh: <strong>{rec.reviewed_by}</strong> pada {new Date(rec.created_at).toLocaleDateString("id-ID")}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* SECTION 2: COMPANY PROFILE & IPO DETAILS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print-break-after">
          
          {/* Company Profile */}
          {cp && (
            <Card className="bg-card border border-border rounded-xl print-card">
              <CardHeader>
                <CardTitle className="text-xs font-bold flex items-center gap-2 text-foreground">
                  <FileText className="h-4 w-4 text-secondary" />
                  PROFIL PERUSAHAAN
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-muted-foreground uppercase block">Ringkasan Eksekutif</span>
                  <p className="text-xs text-foreground/95 leading-relaxed font-sans">{cp.exec_summary}</p>
                </div>
                <div className="space-y-2">
                  <span className="text-[9px] font-bold text-muted-foreground uppercase block">Pilar Bisnis</span>
                  {cp.business_pillars?.primary && cp.business_pillars.primary.length > 0 ? (
                    <div className="max-h-[160px] overflow-y-auto pr-2">
                      <ul className="list-disc pl-5 space-y-1.5 text-xs text-foreground/90 font-sans leading-relaxed">
                        {cp.business_pillars.primary.map((pillar, idx) => (
                          <li key={idx}>
                            {pillar}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground italic">Pilar bisnis tidak tersedia.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* IPO Detail */}
          {ipo && (
            <Card className="bg-card border border-border rounded-xl print-card">
              <CardHeader>
                <CardTitle className="text-xs font-bold flex items-center gap-2 text-foreground">
                  <FileText className="h-4 w-4 text-accent" />
                  DETAIL STRUKTUR IPO
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table className="[&_td]:px-3 [&_td]:h-10 [&_td:first-child]:pl-4 [&_td:last-child]:pr-4 border-collapse">
                  <TableBody>
                    <TableRow className="hover:bg-transparent">
                      <TableCell className="text-xs font-semibold text-muted-foreground">Sektor</TableCell>
                      <TableCell className="text-xs text-right font-sans text-primary font-bold">{ipo.sector}</TableCell>
                    </TableRow>
                    <TableRow className="hover:bg-transparent">
                      <TableCell className="text-xs font-semibold text-muted-foreground">Saham Ditawarkan</TableCell>
                      <TableCell className="text-xs text-right font-mono tabular-nums text-primary font-bold">
                        {ipo.shares_offered ? formatNumber(ipo.shares_offered) : "-"} Lbr
                      </TableCell>
                    </TableRow>
                    <TableRow className="hover:bg-transparent">
                      <TableCell className="text-xs font-semibold text-muted-foreground">Persentase Kepemilikan Dijual</TableCell>
                      <TableCell className="text-xs text-right font-mono tabular-nums text-primary font-bold">{ipo.ownership_sold_pct}%</TableCell>
                    </TableRow>
                    <TableRow className="hover:bg-transparent">
                      <TableCell className="text-xs font-semibold text-muted-foreground">Harga Penawaran</TableCell>
                      <TableCell className="text-xs text-right font-mono tabular-nums text-primary font-bold">{formatIDR(ipo.offering_price)}</TableCell>
                    </TableRow>
                    <TableRow className="hover:bg-transparent">
                      <TableCell className="text-xs font-semibold text-muted-foreground">Pendapat Kewajaran</TableCell>
                      <TableCell className="text-xs text-right font-mono text-primary font-bold">
                        <StatusBadge status={ipo.fairness_flag || "IDLE"} className="scale-90 origin-right" />
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

        </div>

        {/* SECTION 3: FINANCIALS & VALUATION */}
        <div className="space-y-4 print-break-after">
          
          {/* Table Financials */}
          {fin.length > 0 && (
            <Card className="bg-card border border-border rounded-xl print-card">
              <CardHeader>
                <CardTitle className="text-xs font-bold flex items-center gap-2 text-foreground">
                  <TrendingUp className="h-4 w-4 text-secondary" />
                  LAPORAN KEUANGAN HISTORIS
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table className="min-w-[650px] [&_th]:px-3 [&_td]:px-3 [&_th]:h-9 [&_td]:h-10 [&_th:first-child]:pl-4 [&_td:first-child]:pl-4 [&_th:last-child]:pr-4 [&_td:last-child]:pr-4 border-collapse">
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Periode</TableHead>
                      <TableHead className="text-xs font-bold text-muted-foreground text-right uppercase tracking-wider">Pendapatan</TableHead>
                      <TableHead className="text-xs font-bold text-muted-foreground text-right uppercase tracking-wider">Laba Kotor</TableHead>
                      <TableHead className="text-xs font-bold text-muted-foreground text-right uppercase tracking-wider">Laba Bersih</TableHead>
                      <TableHead className="text-xs font-bold text-muted-foreground text-right uppercase tracking-wider">Dividen</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fin.map((st) => (
                      <TableRow key={st.id} className="hover:bg-muted/5">
                        <TableCell className="text-xs font-bold text-foreground font-sans">{st.period_label}</TableCell>
                        <TableCell className="text-xs text-right font-mono tabular-nums text-primary">{formatIDR(st.revenue)}</TableCell>
                        <TableCell className="text-xs text-right font-mono tabular-nums text-primary">{formatIDR(st.gross_profit)}</TableCell>
                        <TableCell className="text-xs text-right font-mono tabular-nums text-primary">{formatIDR(st.net_profit)}</TableCell>
                        <TableCell className="text-xs text-right font-mono tabular-nums text-primary">{formatIDR(st.dividend)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
            </Card>
          )}

          {/* Valuation Metrics */}
          {val && (
            <Card className="bg-card border border-border rounded-xl print-card">
              <CardHeader>
                <CardTitle className="text-xs font-bold flex items-center gap-2 text-foreground">
                  <ShieldCheck className="h-4 w-4 text-secondary" />
                  METRIK VALUASI PASAR
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table className="[&_td]:px-3 [&_td]:h-10 [&_td:first-child]:pl-4 [&_td:last-child]:pr-4 border-collapse">
                  <TableBody>
                    <TableRow className="hover:bg-transparent">
                      <TableCell className="text-xs font-semibold text-muted-foreground">Price to Earnings (PER)</TableCell>
                      <TableCell className="text-xs text-right font-mono tabular-nums text-primary font-bold">{val.per?.toFixed(2)}x</TableCell>
                    </TableRow>
                    <TableRow className="hover:bg-transparent">
                      <TableCell className="text-xs font-semibold text-muted-foreground">Price to Book Value (PBV)</TableCell>
                      <TableCell className="text-xs text-right font-mono tabular-nums text-primary font-bold">{val.pbv?.toFixed(2)}x</TableCell>
                    </TableRow>
                    <TableRow className="hover:bg-transparent">
                      <TableCell className="text-xs font-semibold text-muted-foreground">Debt to Equity (DER)</TableCell>
                      <TableCell className="text-xs text-right font-mono tabular-nums text-primary font-bold">{val.der?.toFixed(2)}x</TableCell>
                    </TableRow>
                    <TableRow className="hover:bg-transparent">
                      <TableCell className="text-xs font-semibold text-muted-foreground">Kapitalisasi Pasar</TableCell>
                      <TableCell className="text-xs text-right font-mono tabular-nums text-accent font-bold">{formatIDR(val.market_cap)}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

        </div>

        {/* SECTION 4: OWNERSHIP & RED FLAGS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print-card">
          
          {/* Post-IPO Ownership */}
          {own.length > 0 && (
            <Card className="bg-card border border-border rounded-xl print-card">
              <CardHeader>
                <CardTitle className="text-xs font-bold flex items-center gap-2 text-foreground">
                  <Users className="h-4 w-4 text-secondary" />
                  STRUKTUR KEPEMILIKAN (POST-IPO)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table className="min-w-[500px] [&_th]:px-3 [&_td]:px-3 [&_th]:h-9 [&_td]:h-10 [&_th:first-child]:pl-4 [&_td:first-child]:pl-4 [&_th:last-child]:pr-4 [&_td:last-child]:pr-4 border-collapse">
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Pemegang Saham</TableHead>
                      <TableHead className="text-xs font-bold text-muted-foreground text-right uppercase tracking-wider">Kepemilikan %</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {own.filter(s => s.snapshot === "POST_IPO").map((s) => (
                      <TableRow key={s.id} className="hover:bg-transparent">
                        <TableCell className="text-xs font-medium text-foreground">{s.holder_name}</TableCell>
                        <TableCell className="text-xs text-right font-mono tabular-nums text-primary font-bold">{s.ownership_pct?.toFixed(2)}%</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
            </Card>
          )}

          {/* Anomalies / Red Flags */}
          {anom.length > 0 && (
            <Card className="bg-card border border-border rounded-xl print-card">
              <CardHeader>
                <CardTitle className="text-xs font-bold flex items-center gap-2 text-foreground">
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                  BENDERA MERAH / RISIKO TERDETEKSI
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                {anom.map((an) => (
                  <div key={an.id} className="border-l-2 border-red-500 pl-3 py-1 space-y-1">
                    <div className="flex justify-between items-center gap-2 text-[10px]">
                      <span className="font-bold text-primary font-mono">{an.category?.replace("_", " ")}</span>
                      <span className="text-red-500 font-bold font-mono">{an.severity}</span>
                    </div>
                    <p className="text-xs text-foreground/80 leading-normal font-sans">{an.description}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

        </div>

        {/* compiled report disclaimer at bottom */}
        {disclaimer && (
          <div className="border-t border-border/20 pt-4 text-center text-[9px] text-muted-foreground font-mono leading-relaxed p-4 bg-muted/10 rounded-xl">
            {disclaimer}
          </div>
        )}

      </div>

    </div>
  );
}
