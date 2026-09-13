"use client";

import React, { useState } from "react";
import { useAffiliates } from "@/lib/hooks/use-affiliates";
import { useTranslation } from "@/lib/stores/language.store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyEntity } from "@/components/shared/empty-entity";
import { SourcePageChips } from "@/components/shared/source-page-chip";
import { Loader2, Network, Building2 } from "lucide-react";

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

  // Find the central entity (the entity appearing most frequently in relations)
  const entityCounts: Record<string, number> = {};
  relations.forEach((rel) => {
    if (rel.entity_a) {
      entityCounts[rel.entity_a] = (entityCounts[rel.entity_a] || 0) + 1;
    }
    if (rel.entity_b) {
      entityCounts[rel.entity_b] = (entityCounts[rel.entity_b] || 0) + 1;
    }
  });

  let centralEntity = "";
  let maxCount = 0;
  Object.entries(entityCounts).forEach(([entity, count]) => {
    if (count > maxCount) {
      maxCount = count;
      centralEntity = entity;
    }
  });

  if (!centralEntity && relations.length > 0) {
    centralEntity = relations[0].entity_a || "";
  }

  // Classify relations based on whether they describe parent or children relations relative to central entity
  const parents = relations.filter((rel) => rel.entity_b === centralEntity);
  const children = relations.filter((rel) => rel.entity_a === centralEntity);
  const otherRelations = relations.filter(
    (rel) => rel.entity_a !== centralEntity && rel.entity_b !== centralEntity
  );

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

  const NodeCard = ({
    id,
    name,
    role,
    relationType,
    description,
    sourcePages,
  }: {
    id: string;
    name: string;
    role: string;
    relationType?: string | null | undefined;
    description?: string | null | undefined;
    sourcePages?: any;
  }) => {
    const isOpen = activeTooltipId === id;
    return (
      <div
        className="relative flex flex-col items-center"
        onMouseEnter={() => setActiveTooltipId(id)}
        onMouseLeave={() => setActiveTooltipId(null)}
        onClick={() => setActiveTooltipId(activeTooltipId === id ? null : id)}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-lg border border-border/80 bg-background/80 shadow-xs min-w-[200px] max-w-[260px] justify-start cursor-pointer hover:bg-muted/10 hover:border-secondary/35 transition-all">
          <div className={`p-1.5 rounded-lg ${role === "PENGENDALI" ? "bg-secondary/10 text-secondary" : "bg-accent/10 text-accent"}`}>
            <Building2 className="h-4 w-4" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-[9px] font-mono font-bold text-muted-foreground uppercase tracking-wider">
              {relationType ? relationType.replace("_", " ") : role}
            </span>
            <span className="text-xs font-bold text-foreground line-clamp-2">{name}</span>
          </div>
        </div>

        {/* Hover/Click Detailed Tooltip Card */}
        {isOpen && (
          <div className="absolute z-30 bottom-[105%] left-1/2 -translate-x-1/2 w-80 p-4 rounded-lg border border-border bg-popover text-popover-foreground shadow-sm animate-in fade-in-50 zoom-in-95 duration-150">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-border/40 pb-1.5">
                <span className="text-[9px] uppercase font-bold font-mono text-secondary">Detail Hubungan</span>
                {relationType && getRelationBadge(relationType)}
              </div>
              <p className="text-[11px] text-foreground/90 leading-relaxed font-sans font-medium">
                {description || "Tidak ada deskripsi detail hubungan."}
              </p>
              {sourcePages?.relation_type && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-border/30">
                  <span className="text-[9px] text-muted-foreground font-mono">Ref Halaman:</span>
                  <SourcePageChips pages={sourcePages.relation_type} />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      
      <Card className="border-border bg-card rounded-xl">
        <CardHeader>
          <CardTitle className="text-sm font-bold flex items-center gap-2 text-foreground">
            <Network className="h-4 w-4 text-secondary" />
            {t.dashboard?.affiliates?.title || "Hubungan Afiliasi & Pihak Berelasi"}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="flex flex-col items-center w-full py-8 space-y-4">
            
            {/* 1. Parents Level */}
            {parents.length > 0 && (
              <div className="flex flex-col items-center w-full">
                <div className="flex flex-wrap justify-center gap-8 md:gap-12 pb-4">
                  {parents.map((rel) => (
                    <NodeCard
                      key={rel.id}
                      id={rel.id}
                      name={rel.entity_a || ""}
                      role="PENGENDALI"
                      relationType={rel.relation_type}
                      description={rel.description}
                      sourcePages={rel.source_pages}
                    />
                  ))}
                </div>
                {/* Connector from Parents to Central */}
                <div className="w-full flex justify-center items-center h-8 relative">
                  <div className="absolute top-0 bottom-0 w-0.5 bg-border border-dashed border-l-2" />
                  {parents.length > 1 && (
                    <div className="absolute top-0 left-[15%] right-[15%] h-0.5 bg-border border-t-2 border-dashed" />
                  )}
                </div>
              </div>
            )}

            {/* 2. Central Entity Level */}
            <div className="flex flex-col items-center relative z-10">
              <div className="px-6 py-4 rounded-xl border border-primary/50 bg-primary/5 text-primary shadow-md shadow-primary/5 ring-1 ring-primary/20 min-w-[220px] max-w-[280px] text-center flex flex-col gap-1.5 items-center">
                <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                  <Building2 className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-primary/80">Entitas Utama</span>
                <span className="text-sm font-extrabold text-foreground">{centralEntity}</span>
              </div>
            </div>

            {/* 3. Children Level */}
            {children.length > 0 && (
              <div className="flex flex-col items-center w-full">
                {/* Connector from Central to Children */}
                <div className="w-full flex justify-center items-center h-8 relative">
                  <div className="absolute top-0 bottom-0 w-0.5 bg-border border-dashed border-l-2" />
                  {children.length > 1 && (
                    <div className="absolute bottom-0 left-[15%] right-[15%] h-0.5 bg-border border-t-2 border-dashed" />
                  )}
                </div>
                <div className="flex flex-wrap justify-center gap-8 md:gap-12 pt-4">
                  {children.map((rel) => (
                    <NodeCard
                      key={rel.id}
                      id={rel.id}
                      name={rel.entity_b || ""}
                      role="ANAK PERUSAHAAN"
                      relationType={rel.relation_type}
                      description={rel.description}
                      sourcePages={rel.source_pages}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* 4. Other/Indirect Relations */}
            {otherRelations.length > 0 && (
              <div className="w-full pt-8 border-t border-border/40 mt-8 space-y-4">
                <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider text-center">Hubungan Lainnya</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {otherRelations.map((rel) => (
                    <div key={rel.id} className="p-3 border border-border/40 rounded-lg bg-card/50 flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold text-foreground truncate">{rel.entity_a || ""}</span>
                        <span className="text-[8px] font-mono bg-muted px-1.5 py-0.5 rounded text-muted-foreground">{rel.relation_type || ""}</span>
                        <span className="text-[10px] font-bold text-foreground truncate">{rel.entity_b || ""}</span>
                      </div>
                      {rel.description && <p className="text-[10px] text-muted-foreground">{rel.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </CardContent>
      </Card>

    </div>
  );
}
