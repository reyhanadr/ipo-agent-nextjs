"use client";

import React from "react";
import { useEvidence } from "@/lib/hooks/use-evidence";
import { useTranslation } from "@/lib/stores/language.store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyEntity } from "@/components/shared/empty-entity";
import { ConfidenceMeter } from "@/components/shared/confidence-meter";
import { SourcePageChip, SourcePageChips } from "@/components/shared/source-page-chip";
import { Loader2, ShieldCheck, CheckCircle2, XCircle } from "lucide-react";

interface EvidenceTabProps {
  documentId: string;
}

export function EvidenceTab({ documentId }: EvidenceTabProps) {
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch } = useEvidence(documentId);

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
        <p className="text-xs text-red-500 font-mono">Gagal memuat evidence grounding.</p>
        <Button size="sm" onClick={() => refetch()}>{t.common.retry}</Button>
      </div>
    );
  }

  const evidenceList = data?.extraction_evidence || [];

  if (evidenceList.length === 0) {
    return (
      <EmptyEntity
        title="Evidence Grounding Kosong"
        message="Tidak ditemukan log auditabilitas grounding data dalam dokumen prospektus ini."
      />
    );
  }

  // Clean field path dot-notation (e.g., company_profile.exec_summary -> Company Profile > Exec Summary)
  const formatFieldRef = (field: string) => {
    return field
      .split(".")
      .map((word) => word.replace("_", " "))
      .join(" → ");
  };

  return (
    <div className="space-y-6">
      
      <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
        <CardHeader>
          <CardTitle className="text-sm font-bold flex items-center gap-2 text-primary">
            <ShieldCheck className="h-4 w-4 text-secondary" />
            {t.dashboard?.evidence?.title || "Grounding Auditabilitas Hasil Ekstraksi"}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table className="min-w-[950px] [&_th]:px-3 [&_td]:px-3 [&_th]:h-9 [&_td]:h-10 [&_th:first-child]:pl-4 [&_td:first-child]:pl-4 [&_th:last-child]:pr-4 [&_td:last-child]:pr-4 border-collapse">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="text-xs font-bold text-muted-foreground w-[220px]">
                    {t.dashboard?.evidence?.fieldRef || "Nama Kolom / Field"}
                  </TableHead>
                  <TableHead className="text-xs font-bold text-muted-foreground min-w-[200px]">
                    {t.dashboard?.evidence?.claimedValue || "Nilai Ekstraksi"}
                  </TableHead>
                  <TableHead className="text-xs font-bold text-muted-foreground text-center w-[100px]">
                    {t.dashboard?.evidence?.grounded || "Grounded?"}
                  </TableHead>
                  <TableHead className="text-xs font-bold text-muted-foreground w-[160px]">
                    Tingkat Keyakinan
                  </TableHead>
                  <TableHead className="text-xs font-bold text-muted-foreground max-w-[200px]">
                    {t.dashboard?.evidence?.note || "Catatan Audit"}
                  </TableHead>
                  <TableHead className="text-xs font-bold text-muted-foreground text-center w-[80px]">Ref</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {evidenceList.map((ev) => (
                  <TableRow key={ev.id} className="hover:bg-muted/10">
                    <TableCell className="text-xs font-bold text-foreground font-mono capitalize text-[10px]">
                      {formatFieldRef(ev.field_ref)}
                    </TableCell>
                    <TableCell className="text-xs text-foreground/80 leading-relaxed font-sans max-w-[300px] truncate">
                      {ev.claimed_value || "-"}
                    </TableCell>
                    <TableCell className="text-center align-middle">
                      <div className="flex justify-center">
                        {ev.grounded ? (
                          <Badge className="bg-emerald-500/10 border-emerald-500/20 text-emerald-600 hover:bg-emerald-500/15 text-[9px] font-bold font-sans flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3" />
                            {t.dashboard?.evidence?.yes || "Ya"}
                          </Badge>
                        ) : (
                          <Badge className="bg-red-500/10 border-red-500/20 text-red-600 hover:bg-red-500/15 text-[9px] font-bold font-sans flex items-center gap-1">
                            <XCircle className="h-3 w-3" />
                            {t.dashboard?.evidence?.no || "Tidak"}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="align-middle">
                      <ConfidenceMeter score={ev.confidence || 0} showText={false} className="py-1" />
                      <span className="text-[9px] font-mono tabular-nums text-muted-foreground block text-right">
                        {Math.round((ev.confidence || 0) * 100)}%
                      </span>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground leading-normal font-sans max-w-[200px]">
                      {ev.note || "-"}
                    </TableCell>
                    <TableCell className="text-center align-middle">
                      <div className="flex flex-col items-center gap-1 justify-center">
                            <SourcePageChips pages={ev.source_pages?.[ev.field_ref]} />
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
  );
}
