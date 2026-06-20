"use client";

import React from "react";
import { useExtractionResult } from "@/lib/hooks/use-extraction-result";
import { useTranslation } from "@/lib/stores/language.store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyEntity } from "@/components/shared/empty-entity";
import { SourcePageChip } from "@/components/shared/source-page-chip";
import { Loader2, FileText, Compass, Clock } from "lucide-react";

interface CompanyProfileTabProps {
  documentId: string;
}

export function CompanyProfileTab({ documentId }: CompanyProfileTabProps) {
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
        <p className="text-xs text-red-500 font-mono">Gagal memuat profil perusahaan.</p>
        <Button size="sm" onClick={() => refetch()}>{t.common.retry}</Button>
      </div>
    );
  }

  const profile = data?.company_profile;

  if (!profile) {
    return (
      <EmptyEntity
        title="Profil Perusahaan Kosong"
        message="Data profil perusahaan tidak dapat diekstraksi dari dokumen prospektus ini."
      />
    );
  }

  // Helper to render source page chips safely
  const renderSourcePages = (fieldKey: string) => {
    const pages = profile.source_pages?.[fieldKey];
    if (!pages || !Array.isArray(pages) || pages.length === 0) return null;
    return (
      <div className="flex flex-wrap gap-1 mt-2">
        {pages.map((p, idx) => (
          <SourcePageChip key={idx} page={p} />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Executive Summary */}
      <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-bold flex items-center gap-2 text-primary">
            <FileText className="h-4 w-4 text-secondary" />
            {t.dashboard?.profile?.summary || "Ringkasan Eksekutif"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs text-foreground/90 leading-relaxed font-sans">
            {profile.exec_summary || "Detail ringkasan tidak tersedia."}
          </p>
          {renderSourcePages("exec_summary")}
        </CardContent>
      </Card>

      {/* Business Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Primary Pillars */}
        <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-bold flex items-center gap-2 text-primary">
              <Compass className="h-4 w-4 text-secondary" />
              {t.dashboard?.profile?.pillarsPrimary || "Pilar Utama"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {profile.business_pillars?.primary && profile.business_pillars.primary.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {profile.business_pillars.primary.map((pillar, idx) => (
                  <Badge key={idx} variant="secondary" className="bg-secondary/10 border-secondary/20 text-secondary hover:bg-secondary/15 font-sans font-medium text-xs px-2.5 py-1">
                    {pillar}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground italic">Pilar utama tidak tersedia.</p>
            )}
            {renderSourcePages("business_pillars")}
          </CardContent>
        </Card>

        {/* Secondary Pillars */}
        <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-bold flex items-center gap-2 text-primary">
              <Compass className="h-4 w-4 text-accent" />
              {t.dashboard?.profile?.pillarsSecondary || "Pilar Pendukung"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {profile.business_pillars?.secondary && profile.business_pillars.secondary.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {profile.business_pillars.secondary.map((pillar, idx) => (
                  <Badge key={idx} variant="outline" className="border-accent/30 text-accent hover:bg-accent/5 font-sans font-medium text-xs px-2.5 py-1">
                    {pillar}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground italic">Pilar pendukung tidak tersedia.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* History */}
      <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
        <CardHeader>
          <CardTitle className="text-sm font-bold flex items-center gap-2 text-primary">
            <Clock className="h-4 w-4 text-secondary" />
            {t.dashboard?.profile?.history || "Sejarah Perusahaan"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs text-foreground/90 leading-relaxed font-sans">
            {profile.history || "Detail sejarah tidak tersedia."}
          </p>
          {renderSourcePages("history")}
        </CardContent>
      </Card>
    </div>
  );
}
