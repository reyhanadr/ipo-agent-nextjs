"use client";

import React, { use } from "react";
import Link from "next/link";
import { ArrowLeft, Cpu, AlertTriangle } from "lucide-react";
import { useDocument } from "@/lib/hooks/use-document";
import { useTranslation } from "@/lib/stores/language.store";
import { ChatPanel } from "@/components/chat/chat-panel";
import { Button } from "@/components/ui/button";

interface AskPageProps {
  params: Promise<{ id: string }>;
}

export default function AskPage({ params }: AskPageProps) {
  const { id: documentId } = use(params);
  const { t } = useTranslation();

  const { data: document, isLoading, error } = useDocument(documentId);

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-screen bg-background text-foreground items-center justify-center p-4">
        <Cpu className="h-8 w-8 animate-spin text-secondary mb-4" />
        <p className="text-xs text-muted-foreground font-mono">{t.common.loading}</p>
      </div>
    );
  }

  if (error || !document) {
    return (
      <div className="flex flex-col min-h-screen bg-background text-foreground items-center justify-center p-4 space-y-4">
        <AlertTriangle className="h-10 w-10 text-red-500" />
        <h3 className="text-sm font-bold">{t.common.error}</h3>
        <p className="text-xs text-muted-foreground">Dokumen tidak ditemukan atau akses ditolak.</p>
        <Link href="/">
          <Button className="bg-secondary text-secondary-foreground text-xs cursor-pointer">{t.common.home}</Button>
        </Link>
      </div>
    );
  }

  const isDocumentReady = document.status === "COMPLETED";

  return (
    <div className="flex flex-col h-screen max-h-screen bg-background text-foreground overflow-hidden">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-card shrink-0 select-none">
        <div className="container mx-auto flex h-16 max-w-6xl items-center px-4">
          <Link
            href={`/documents/${documentId}`}
            passHref
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mr-4 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t.common.backToAnalysis}</span>
          </Link>
          <div className="h-4 w-[1px] bg-border mr-4" />
          <span className="font-heading font-semibold text-sm truncate max-w-xs text-foreground">
            {document.filename}
          </span>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 overflow-hidden container mx-auto max-w-3xl px-4 py-6 flex flex-col">
        <div className="flex-1 min-h-0">
          <ChatPanel documentId={documentId} isDocumentReady={isDocumentReady} />
        </div>
      </main>
    </div>
  );
}
