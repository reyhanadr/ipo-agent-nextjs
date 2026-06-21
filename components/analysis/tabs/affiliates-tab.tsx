"use client";

import React, { useState } from "react";
import { useAffiliates } from "@/lib/hooks/use-affiliates";
import { useTranslation } from "@/lib/stores/language.store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyEntity } from "@/components/shared/empty-entity";
import { SourcePageChip, SourcePageChips } from "@/components/shared/source-page-chip";
import { Loader2, Network, ArrowRight, Building2 } from "lucide-react";

interface AffiliatesTabProps {
  documentId: string;
}

export function AffiliatesTab({ documentId }: AffiliatesTabProps) {
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch } = useAffiliates(documentId);
  const [activeTooltipId, setActiveTooltipId] = useState<string | null>(null);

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
        <p className="text-xs text-red-500 font-mono">Gagal memuat hubungan afiliasi.</p>
        <Button size="sm" onClick={() => refetch()}>{t.common.retry}</Button>
      </div>
    );
  }

  const relations = data?.affiliate_relation || [];

  if (relations.length === 0) {
    return (
      <EmptyEntity
        title="Hubungan Afiliasi Kosong"
        message="Tidak ditemukan hubungan afiliasi atau transaksi pihak berelasi yang tercatat dalam dokumen prospektus."
      />
    );
  }

  // Get semantic badge color classes based on relation_type
  const getRelationBadge = (type: string) => {
    switch (type) {
      case "PARENT_SUBSIDIARY":
        return (
          <Badge className="bg-sky-500/10 border-sky-500/20 text-sky-600 hover:bg-sky-500/15 font-mono text-[9px] font-bold">
            PARENT / SUBSIDIARY
          </Badge>
        );
      case "AFFILIATE":
        return (
          <Badge className="bg-amber-500/10 border-amber-500/20 text-amber-600 hover:bg-amber-500/15 font-mono text-[9px] font-bold">
            AFFILIATE
          </Badge>
        );
      case "JOINT_VENTURE":
        return (
          <Badge className="bg-purple-500/10 border-purple-500/20 text-purple-600 hover:bg-purple-500/15 font-mono text-[9px] font-bold">
            JOINT VENTURE
          </Badge>
        );
      case "ASSOCIATE":
        return (
          <Badge className="bg-blue-500/10 border-blue-500/20 text-blue-600 hover:bg-blue-500/15 font-mono text-[9px] font-bold">
            ASSOCIATE
          </Badge>
        );
      case "CONTROLLED_ENTITY":
        return (
          <Badge className="bg-indigo-500/10 border-indigo-500/20 text-indigo-600 hover:bg-indigo-500/15 font-mono text-[9px] font-bold">
            CONTROLLED ENTITY
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="font-mono text-[9px] font-bold">
            {type}
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-6">
      
      <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
        <CardHeader>
          <CardTitle className="text-sm font-bold flex items-center gap-2 text-primary">
            <Network className="h-4 w-4 text-secondary" />
            {t.dashboard?.affiliates?.title || "Hubungan Afiliasi & Pihak Berelasi"}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="flex flex-col gap-6 py-2">
            {relations.map((rel) => {
              const isOpen = activeTooltipId === rel.id;
              return (
                <div
                  key={rel.id}
                  className="relative flex flex-col md:flex-row items-center justify-between gap-4 p-5 rounded-2xl border border-border/40 bg-card/65 backdrop-blur-sm shadow-sm transition-all hover:scale-[1.005] hover:border-secondary/30"
                  onMouseEnter={() => setActiveTooltipId(rel.id)}
                  onMouseLeave={() => setActiveTooltipId(null)}
                  onClick={() => setActiveTooltipId(activeTooltipId === rel.id ? null : rel.id)}
                >
                  
                  {/* Node A */}
                  <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl border border-border/80 bg-background/80 shadow-xs min-w-[180px] justify-center md:justify-start cursor-pointer hover:bg-muted/10 transition-colors">
                    <div className="p-1.5 rounded-lg bg-secondary/10 text-secondary">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-bold text-foreground text-center md:text-left">{rel.entity_a}</span>
                  </div>

                  {/* Connection Line */}
                  <div className="relative flex-1 w-full md:w-auto h-8 md:h-auto flex items-center justify-center min-w-[80px]">
                    <div className="absolute left-0 right-0 h-0.5 border-t-2 border-dashed border-border/80" />
                    <div className="z-10 px-3 py-1 rounded-full border border-secondary/20 bg-secondary/10 hover:bg-secondary/20 text-[9px] font-mono font-black text-secondary tracking-wide uppercase transition-colors">
                      {rel.relation_type ? rel.relation_type.replace("_", " ") : "HUBUNGAN"}
                    </div>
                  </div>

                  {/* Node B */}
                  <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl border border-border/80 bg-background/80 shadow-xs min-w-[180px] justify-center md:justify-start cursor-pointer hover:bg-muted/10 transition-colors">
                    <div className="p-1.5 rounded-lg bg-accent/10 text-accent">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-bold text-foreground text-center md:text-left">{rel.entity_b}</span>
                  </div>

                  {/* Hover/Click Detailed Tooltip Card */}
                  {isOpen && (
                    <div className="absolute z-30 bottom-[90%] left-1/2 -translate-x-1/2 w-80 p-4 rounded-xl border border-border bg-popover/95 backdrop-blur-md text-popover-foreground shadow-lg animate-in fade-in-50 zoom-in-95 duration-150">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between border-b border-border/40 pb-1.5">
                          <span className="text-[9px] uppercase font-bold font-mono text-secondary">Detail Hubungan</span>
                          {rel.relation_type && getRelationBadge(rel.relation_type)}
                        </div>
                        <p className="text-[11px] text-foreground/90 leading-relaxed font-sans font-medium">
                          {rel.description || "Tidak ada deskripsi detail hubungan."}
                        </p>
                        {rel.source_pages?.relation_type && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-border/30">
                            <span className="text-[9px] text-muted-foreground font-mono">Ref Halaman:</span>
                            <SourcePageChips pages={rel.source_pages.relation_type} />
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

    </div>
  );
}
