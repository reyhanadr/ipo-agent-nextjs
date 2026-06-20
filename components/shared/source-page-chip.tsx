import React from "react";
import { cn } from "@/lib/utils";
import { FileText } from "lucide-react";

interface SourcePageChipProps {
  page: number | string;
  onClick?: () => void;
  className?: string;
}

export function SourcePageChip({ page, onClick, className }: SourcePageChipProps) {
  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-semibold font-mono transition-all",
        "bg-secondary/10 border-secondary/20 text-secondary hover:bg-secondary/25 hover:border-secondary/40",
        onClick ? "cursor-pointer active:scale-95" : "cursor-default opacity-85",
        className
      )}
    >
      <FileText className="h-3 w-3 text-secondary" />
      <span>Hal. {page}</span>
    </button>
  );
}
