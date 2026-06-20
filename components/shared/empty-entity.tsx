import React from "react";
import { cn } from "@/lib/utils";
import { Info } from "lucide-react";

interface EmptyEntityProps {
  title?: string;
  message?: string;
  className?: string;
  icon?: React.ReactNode;
}

export function EmptyEntity({
  title = "Data Tidak Tersedia",
  message = "Informasi ini tidak ditemukan dalam dokumen prospektus.",
  className,
  icon,
}: EmptyEntityProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-muted rounded-xl bg-card/40 backdrop-blur-sm min-h-[160px]",
        className
      )}
    >
      <div className="p-3 bg-muted/20 rounded-full text-muted-foreground mb-3">
        {icon || <Info className="h-6 w-6 text-muted-foreground" />}
      </div>
      <h3 className="text-sm font-semibold text-foreground mb-1">{title}</h3>
      <p className="text-xs text-muted-foreground max-w-sm">{message}</p>
    </div>
  );
}
