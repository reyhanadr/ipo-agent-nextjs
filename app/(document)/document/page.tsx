"use client";

import React from "react";
import { DropzoneCard } from "@/components/upload/dropzone-card";
import { useTranslation } from "@/lib/stores/language.store";
import { Button } from "@/components/ui/button";
import { Globe, BookOpen } from "lucide-react";
import Link from "next/link";

export default function HomePage() {
  const { t, language, setLanguage } = useTranslation();

  const toggleLanguage = () => {
    setLanguage(language === "id" ? "en" : "id");
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      {/* Premium Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/60 backdrop-blur-md">
        <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-secondary to-accent flex items-center justify-center font-heading font-extrabold text-foreground shadow-lg shadow-secondary/20">
              IA
            </div>
            <span className="font-heading font-bold text-lg tracking-tight text-foreground">
              IPO Agent
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLanguage}
              className="gap-1.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted/10"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{language === "id" ? "Bahasa Indonesia" : "English"}</span>
            </Button>

            <Link href="/styleguide" passHref>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 border-border/40 hover:bg-muted/30 text-xs text-muted-foreground hover:text-foreground"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>{t.common.styleguide}</span>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-16 max-w-4xl mx-auto w-full space-y-12">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-secondary/25 bg-secondary/10 text-xs font-semibold text-secondary">
            <span className="h-2 w-2 rounded-full bg-secondary animate-pulse" />
            <span>Multi-Agent AI Engine</span>
          </div>

          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight font-heading max-w-2xl leading-tight">
            Analisis Prospektus IPO Tebal Secara Instan & Akurat
          </h2>

          <p className="text-muted-foreground text-base max-w-lg mx-auto">
            Unggah prospektus IPO berformat PDF untuk diekstraksi secara otomatis oleh sistem AI multi-agent kami guna menyajikan visualisasi legal dan finansial.
          </p>
        </div>

        {/* Drag and Drop Card */}
        <div className="w-full">
          <DropzoneCard />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 bg-background/30 py-6 text-center text-xs text-muted-foreground">
        <p>© 2026 IPO Agent — Multi-Agent AI Engine. All rights reserved.</p>
      </footer>
    </div>
  );
}
