"use client";

import React from "react";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConfidenceMeter } from "@/components/shared/confidence-meter";
import { SourcePageChip } from "@/components/shared/source-page-chip";
import { EmptyEntity } from "@/components/shared/empty-entity";
import { formatIDR, formatNumber } from "@/lib/utils/formatters";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function StyleGuidePage() {
  return (
    <div className="container mx-auto py-12 px-4 space-y-12 max-w-6xl">
      <div className="space-y-2 border-b border-border pb-6">
        <h1 className="text-4xl font-extrabold tracking-tight font-heading text-foreground">
          IPO Agent Style Guide
        </h1>
        <p className="text-muted-foreground text-lg">
          Dokumentasi visual dari token desain, tipografi, format data, dan komponen bersama untuk aplikasi IPO Agent.
        </p>
      </div>

      {/* SECTION: Color Palette */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold font-heading">Sistem Warna (Tailwind v4)</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-border/30 bg-card">
            <CardContent className="p-4 space-y-4">
              <div className="h-16 w-full rounded bg-primary border border-white/10" />
              <div>
                <p className="font-bold text-sm">Primary (Brand Base)</p>
                <p className="text-xs font-mono text-muted-foreground">#0F172A</p>
                <p className="text-xs font-mono text-muted-foreground">--color-primary</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/30 bg-card">
            <CardContent className="p-4 space-y-4">
              <div className="h-16 w-full rounded bg-secondary" />
              <div>
                <p className="font-bold text-sm">Secondary (Accent Info)</p>
                <p className="text-xs font-mono text-muted-foreground">#0EA5E9</p>
                <p className="text-xs font-mono text-muted-foreground">--color-secondary</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/30 bg-card">
            <CardContent className="p-4 space-y-4">
              <div className="h-16 w-full rounded bg-accent" />
              <div>
                <p className="font-bold text-sm">Accent (Success indicator)</p>
                <p className="text-xs font-mono text-muted-foreground">#10B981</p>
                <p className="text-xs font-mono text-muted-foreground">--color-accent</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/30 bg-card">
            <CardContent className="p-4 space-y-4">
              <div className="h-16 w-full rounded bg-warning" />
              <div>
                <p className="font-bold text-sm">Warning (Cautious)</p>
                <p className="text-xs font-mono text-muted-foreground">#F59E0B</p>
                <p className="text-xs font-mono text-muted-foreground">--color-warning</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/30 bg-card">
            <CardContent className="p-4 space-y-4">
              <div className="h-16 w-full rounded bg-danger" />
              <div>
                <p className="font-bold text-sm">Danger (Avoid/Error)</p>
                <p className="text-xs font-mono text-muted-foreground">#EF4444</p>
                <p className="text-xs font-mono text-muted-foreground">--color-danger</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/30 bg-card">
            <CardContent className="p-4 space-y-4">
              <div className="h-16 w-full rounded bg-background border border-border" />
              <div>
                <p className="font-bold text-sm">Default Background</p>
                <p className="text-xs font-mono text-muted-foreground">#0F172A</p>
                <p className="text-xs font-mono text-muted-foreground">--background</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/30 bg-card">
            <CardContent className="p-4 space-y-4">
              <div className="h-16 w-full rounded bg-muted" />
              <div>
                <p className="font-bold text-sm">Muted Background</p>
                <p className="text-xs font-mono text-muted-foreground">#334155</p>
                <p className="text-xs font-mono text-muted-foreground">--muted</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/30 bg-card">
            <CardContent className="p-4 space-y-4">
              <div className="h-16 w-full rounded bg-card border border-border/30" />
              <div>
                <p className="font-bold text-sm">Card Component Base</p>
                <p className="text-xs font-mono text-muted-foreground">#1E293B</p>
                <p className="text-xs font-mono text-muted-foreground">--card</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* SECTION: Typography */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold font-heading">Tipografi & Hirarki Font</h2>
        <Card className="border-border/30 bg-card">
          <CardContent className="p-6 space-y-6">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-mono tracking-wider text-secondary">Font Heading: Plus Jakarta Sans</span>
              <p className="text-3xl font-extrabold font-heading">The Quick Brown Fox Jumps Over The Lazy Dog</p>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-mono tracking-wider text-secondary">Font Body: Inter</span>
              <p className="text-base text-muted-foreground font-body leading-relaxed">
                Prospektus analisis IPO membutuhkan visualisasi dan layout data yang tebal namun tetap terstruktur dan readable.
                Platform IPO Agent menggunakan jenis huruf Inter untuk memastikan kejelasan informasi legal dan deskripsi teks.
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-mono tracking-wider text-secondary">Font Data/Monospace: IBM Plex Mono</span>
              <p className="text-lg font-semibold font-mono tracking-tight text-foreground">
                Rp 2.500.000.000.000 (PER: 12.4x | PBV: 1.8x)
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* SECTION: Formatting Utils */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold font-heading">Utilitas Pemformatan (formatIDR, formatNumber)</h2>
        <Card className="border-border/30 bg-card">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-muted-foreground">formatIDR(1250000000000)</p>
                <p className="text-2xl font-bold font-mono text-accent">{formatIDR(1250000000000)}</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-semibold text-muted-foreground">formatNumber(1542000.75)</p>
                <p className="text-2xl font-bold font-mono text-secondary">{formatNumber(1542000.75)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* SECTION: Shared Components */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold font-heading">Komponen Bersama (Shared Components)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* StatusBadge & SourcePageChip */}
          <Card className="border-border/30 bg-card">
            <CardHeader>
              <CardTitle className="text-base font-heading">Status Badge & Source Page Chip</CardTitle>
              <CardDescription>Badges untuk status pipeline, keputusan rekomendasi, dan reference chip halaman prospektus.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted-foreground mb-2">Status & Recommendations:</p>
                <div className="flex flex-wrap gap-2">
                  <StatusBadge status="SUBSCRIBE" />
                  <StatusBadge status="COMPLETED" />
                  <StatusBadge status="CAUTIOUS" />
                  <StatusBadge status="RUNNING" />
                  <StatusBadge status="AVOID" />
                  <StatusBadge status="FAILED" />
                  <StatusBadge status="QUEUED" />
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted-foreground mb-2">Source Page References:</p>
                <div className="flex flex-wrap gap-2">
                  <SourcePageChip page={12} onClick={() => alert("Membuka Hal. 12")} />
                  <SourcePageChip page={108} onClick={() => alert("Membuka Hal. 108")} />
                  <SourcePageChip page="50-52" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* ConfidenceMeter */}
          <Card className="border-border/30 bg-card">
            <CardHeader>
              <CardTitle className="text-base font-heading">Confidence Meter</CardTitle>
              <CardDescription>Visualisasi tingkat keyakinan model kecerdasan buatan terhadap data hasil ekstraksi.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <ConfidenceMeter score={92} />
              <ConfidenceMeter score={0.65} />
              <ConfidenceMeter score={35} />
            </CardContent>
          </Card>
        </div>

        {/* EmptyEntity */}
        <div className="space-y-3">
          <p className="text-sm font-semibold text-muted-foreground">Empty State Component (EmptyEntity):</p>
          <EmptyEntity />
        </div>
      </section>
    </div>
  );
}
