"use client";

import React from "react";
import { useAffiliates } from "@/lib/hooks/use-affiliates";
import { useTranslation } from "@/lib/stores/language.store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyEntity } from "@/components/shared/empty-entity";
import { SourcePageChip } from "@/components/shared/source-page-chip";
import { Loader2, Network, ArrowRight } from "lucide-react";

interface AffiliatesTabProps {
  documentId: string;
}

export function AffiliatesTab({ documentId }: AffiliatesTabProps) {
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch } = useAffiliates(documentId);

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
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="text-xs font-bold text-muted-foreground w-[220px]">Entitas A</TableHead>
                  <TableHead className="text-xs font-bold text-muted-foreground w-[60px] text-center"></TableHead>
                  <TableHead className="text-xs font-bold text-muted-foreground w-[220px]">Entitas B</TableHead>
                  <TableHead className="text-xs font-bold text-muted-foreground w-[160px]">{t.dashboard?.affiliates?.relation || "Jenis Hubungan"}</TableHead>
                  <TableHead className="text-xs font-bold text-muted-foreground">{t.dashboard?.affiliates?.description || "Deskripsi Relasi"}</TableHead>
                  <TableHead className="text-xs font-bold text-muted-foreground text-center">Ref</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {relations.map((rel) => (
                  <TableRow key={rel.id} className="hover:bg-muted/10">
                    <TableCell className="text-xs font-bold text-foreground font-sans">{rel.entity_a}</TableCell>
                    <TableCell className="text-center align-middle">
                      <ArrowRight className="h-3 w-3 text-muted-foreground/60 inline" />
                    </TableCell>
                    <TableCell className="text-xs font-bold text-foreground font-sans">{rel.entity_b}</TableCell>
                    <TableCell className="align-middle">
                      {rel.relation_type ? getRelationBadge(rel.relation_type) : "-"}
                    </TableCell>
                    <TableCell className="text-xs text-foreground/80 leading-relaxed font-sans max-w-[320px]">
                      {rel.description}
                    </TableCell>
                    <TableCell className="text-center align-middle">
                      <div className="flex flex-col items-center gap-1 justify-center">
                        {(rel.source_pages as any)?.relation_type?.map((p: number, idx: number) => (
                          <SourcePageChip key={idx} page={p} />
                        ))}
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
