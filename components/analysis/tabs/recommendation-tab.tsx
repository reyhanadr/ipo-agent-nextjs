"use client";

import React, { useEffect } from "react";
import { useRecommendation } from "@/lib/hooks/use-recommendation";
import { useSubmitReview } from "@/lib/hooks/use-submit-review";
import { useTranslation } from "@/lib/stores/language.store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConfidenceMeter } from "@/components/shared/confidence-meter";
import { EmptyEntity } from "@/components/shared/empty-entity";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Award, ClipboardCheck, AlertCircle, ShieldAlert } from "lucide-react";

interface RecommendationTabProps {
  documentId: string;
}

const reviewFormSchema = z.object({
  reviewed_by: z.string().min(1, "Nama analis wajib diisi"),
  status: z.enum(["APPROVED", "OVERRIDDEN"]),
  decision: z.enum(["SUBSCRIBE", "CAUTIOUS", "AVOID"]).optional(),
  reasoning: z.string().optional(),
});

type ReviewFormValues = z.infer<typeof reviewFormSchema>;

export function RecommendationTab({ documentId }: RecommendationTabProps) {
  const { t } = useTranslation();
  const { data: rec, isLoading, isError, refetch } = useRecommendation(documentId);
  const submitReview = useSubmitReview(documentId);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors }
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: {
      reviewed_by: "",
      status: "APPROVED",
      decision: "SUBSCRIBE",
      reasoning: "",
    }
  });

  const selectedStatus = watch("status");

  // Sync existing review status to form fields when loaded
  useEffect(() => {
    if (rec) {
      reset({
        reviewed_by: rec.reviewed_by || "",
        status: rec.review_status === "PENDING" ? "APPROVED" : (rec.review_status as any),
        decision: rec.decision || "SUBSCRIBE",
        reasoning: rec.reasoning || "",
      });
    }
  }, [rec, reset]);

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
        <p className="text-xs text-red-500 font-mono">Gagal memuat rekomendasi investasi.</p>
        <Button size="sm" onClick={() => refetch()}>{t.common.retry}</Button>
      </div>
    );
  }

  if (!rec) {
    return (
      <EmptyEntity
        title="Rekomendasi Kosong"
        message="Rekomendasi investasi dan analisis sintesis AI belum dihasilkan untuk dokumen prospektus ini."
      />
    );
  }

  const onSubmit = (values: ReviewFormValues) => {
    submitReview.mutate({
      reviewed_by: values.reviewed_by,
      status: values.status,
      decision: values.status === "OVERRIDDEN" ? values.decision : rec.decision || "SUBSCRIBE",
      reasoning: values.reasoning,
    });
  };

  const isReviewed = rec.review_status === "APPROVED" || rec.review_status === "OVERRIDDEN";

  return (
    <div className="space-y-6">
      
      {/* 1. AI Recommendation Display Card */}
      <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <CardTitle className="text-sm font-bold flex items-center gap-2 text-primary">
              <Award className="h-4 w-4 text-secondary" />
              {t.dashboard?.recommendation?.title || "Rekomendasi AI"}
            </CardTitle>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
                {t.dashboard?.recommendation?.decisionLabel || "Keputusan AI"}:
              </span>
              <StatusBadge status={rec.decision || "IDLE"} />
            </div>
          </div>
          <CardDescription className="text-[11px] leading-relaxed pt-2 text-muted-foreground border-t border-border/10">
            {rec.summary || "Ringkasan rekomendasi tidak tersedia."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          {/* Confidence Meter */}
          <div className="bg-muted/15 border border-border/30 rounded-xl p-4">
            <ConfidenceMeter score={rec.confidence || 0} />
          </div>

          {/* Reasoning */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-foreground">
              {t.dashboard?.recommendation?.reasoning || "Pertimbangan Fundamental"}
            </h4>
            <p className="text-xs text-foreground/80 leading-relaxed font-sans whitespace-pre-line">
              {rec.reasoning || "Detail pertimbangan tidak tersedia."}
            </p>
          </div>

          {/* Review Status Banner if Reviewed */}
          {isReviewed && (
            <div className={`p-4 rounded-xl border flex gap-3 ${
              rec.review_status === "APPROVED" 
                ? "bg-accent/15 border-accent/30 text-accent-foreground" 
                : "bg-amber-500/15 border-amber-500/30 text-amber-900"
            }`}>
              {rec.review_status === "APPROVED" ? (
                <ClipboardCheck className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              ) : (
                <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <p className="text-xs font-bold font-sans">
                  {rec.review_status === "APPROVED" 
                    ? t.dashboard?.recommendation?.approvedReview || "Disetujui oleh Analis" 
                    : t.dashboard?.recommendation?.overriddenReview || "Diubah/Ditolak oleh Analis"}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  Ditinjau oleh: <strong className="text-primary font-mono">{rec.reviewed_by}</strong> | Tanggal: {new Date(rec.created_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit"
                  })}
                </p>
              </div>
            </div>
          )}

          {/* Disclaimer */}
          {rec.disclaimer && (
            <div className="p-3 bg-muted/20 border border-border/20 rounded-lg flex gap-2 text-[10px] text-muted-foreground leading-relaxed">
              <AlertCircle className="h-4 w-4 shrink-0 text-muted-foreground/80 mt-0.5" />
              <span>{rec.disclaimer}</span>
            </div>
          )}

        </CardContent>
      </Card>

      {/* 2. HITL Review Form */}
      <Card className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm">
        <CardHeader>
          <CardTitle className="text-sm font-bold flex items-center gap-2 text-primary">
            <ClipboardCheck className="h-4 w-4 text-secondary" />
            {t.dashboard?.recommendation?.reviewTitle || "Validasi Human-in-the-Loop (HITL)"}
          </CardTitle>
          <CardDescription className="text-[11px]">
            Tinjau ulang, setujui, atau ubah keputusan rekomendasi AI untuk dokumen ini.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            
            {/* Analyst Name Input */}
            <div className="space-y-1">
              <label htmlFor="reviewed_by" className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                {t.dashboard?.recommendation?.reviewerName || "Nama Analis (Wajib)"}
              </label>
              <Controller
                name="reviewed_by"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="reviewed_by"
                    placeholder="Masukkan nama analis..."
                    className="text-xs focus:ring-secondary/50"
                  />
                )}
              />
              {errors.reviewed_by && (
                <p className="text-[10px] text-red-500 font-mono mt-0.5">{errors.reviewed_by.message}</p>
              )}
            </div>

            {/* Grid for Status and Decision */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Review Status Select */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Status Ulasan
                </label>
                <Controller
                  name="status"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="text-xs bg-white w-full">
                        <SelectValue placeholder="Pilih status..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="APPROVED" className="text-xs">SETUJUI AI (APPROVED)</SelectItem>
                        <SelectItem value="OVERRIDDEN" className="text-xs">UBAH REKOMENDASI (OVERRIDE)</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              {/* Decision Select (Only visible if OVERRIDDEN) */}
              {selectedStatus === "OVERRIDDEN" && (
                <div className="space-y-1 animate-in fade-in-50 duration-200">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Keputusan Baru (Override)
                  </label>
                  <Controller
                    name="decision"
                    control={control}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger className="text-xs bg-white w-full">
                          <SelectValue placeholder="Pilih keputusan baru..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="SUBSCRIBE" className="text-xs">SUBSCRIBE (Menarik)</SelectItem>
                          <SelectItem value="CAUTIOUS" className="text-xs">CAUTIOUS (Hati-hati)</SelectItem>
                          <SelectItem value="AVOID" className="text-xs">AVOID (Hindari)</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              )}

            </div>

            {/* Review Reasoning Notes Textarea */}
            <div className="space-y-1">
              <label htmlFor="reasoning" className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                {t.dashboard?.recommendation?.reasoningLabel || "Catatan Analisis Tambahan"}
              </label>
              <Controller
                name="reasoning"
                control={control}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    id="reasoning"
                    placeholder="Masukkan ulasan rasional pendukung keputusan Anda..."
                    className="text-xs min-h-[90px] focus:ring-secondary/50 font-sans"
                  />
                )}
              />
            </div>

            {/* Actions Button */}
            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                disabled={submitReview.isPending}
                className="text-xs bg-secondary text-secondary-foreground hover:bg-secondary/90 flex items-center gap-1.5"
              >
                {submitReview.isPending && <Loader2 className="h-3 w-3 animate-spin" />}
                {selectedStatus === "APPROVED" 
                  ? t.dashboard?.recommendation?.btnApprove || "Setujui Rekomendasi"
                  : t.dashboard?.recommendation?.btnOverride || "Simpan Perubahan (Override)"}
              </Button>
            </div>

          </form>
        </CardContent>
      </Card>

    </div>
  );
}
