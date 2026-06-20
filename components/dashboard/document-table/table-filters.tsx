"use client";

import React from "react";
import { DocTableFilters } from "@/lib/api/schemas";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/stores/language.store";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X, Calendar } from "lucide-react";

interface TableFiltersProps {
  filters: DocTableFilters;
  onChange: (patch: Partial<DocTableFilters>) => void;
  onReset: () => void;
}

export function TableFilters({ filters, onChange, onReset }: TableFiltersProps) {
  const { t } = useTranslation();

  const handleStatusChange = (val: string | null) => {
    onChange({ status: !val || val === "ALL" ? undefined : val });
  };

  const handleDecisionChange = (val: string | null) => {
    onChange({ decision: !val || val === "ALL" ? undefined : val });
  };

  const handleFairnessChange = (val: string | null) => {
    onChange({ fairness_flag: !val || val === "ALL" ? undefined : val });
  };

  const handleSectorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ sector: e.target.value || undefined });
  };

  const handleDateFromChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ date_from: e.target.value || undefined });
  };

  const handleDateToChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ date_to: e.target.value || undefined });
  };

  return (
    <div className="bg-card/50 border border-border/40 rounded-lg p-5 space-y-4 animate-fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {/* Status Filter */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
            {t.mainDashboard?.table?.status || "Status"}
          </label>
          <Select
            value={filters.status || "ALL"}
            onValueChange={handleStatusChange}
          >
            <SelectTrigger className="w-full text-xs">
              <SelectValue placeholder={t.mainDashboard?.table?.filterStatus || "Pilih Status"} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Statuses</SelectItem>
              <SelectItem value="QUEUED">QUEUED</SelectItem>
              <SelectItem value="PARSING">PARSING</SelectItem>
              <SelectItem value="PROCESSING">PROCESSING</SelectItem>
              <SelectItem value="COMPLETED">COMPLETED</SelectItem>
              <SelectItem value="FAILED">FAILED</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Decision Filter */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
            {t.mainDashboard?.table?.decision || "Decision"}
          </label>
          <Select
            value={filters.decision || "ALL"}
            onValueChange={handleDecisionChange}
          >
            <SelectTrigger className="w-full text-xs">
              <SelectValue placeholder={t.mainDashboard?.table?.filterDecision || "Pilih Keputusan"} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Decisions</SelectItem>
              <SelectItem value="SUBSCRIBE">SUBSCRIBE</SelectItem>
              <SelectItem value="CAUTIOUS">CAUTIOUS</SelectItem>
              <SelectItem value="AVOID">AVOID</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Fairness Flag Filter */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
            Fairness Opinion
          </label>
          <Select
            value={filters.fairness_flag || "ALL"}
            onValueChange={handleFairnessChange}
          >
            <SelectTrigger className="w-full text-xs">
              <SelectValue placeholder={t.mainDashboard?.table?.filterFairness || "Pilih Kepatuhan"} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Opinions</SelectItem>
              <SelectItem value="IN_RANGE">IN_RANGE</SelectItem>
              <SelectItem value="BELOW">BELOW</SelectItem>
              <SelectItem value="ABOVE">ABOVE</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Sector Filter */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
            {t.mainDashboard?.table?.sector || "Sector"}
          </label>
          <Input
            value={filters.sector || ""}
            onChange={handleSectorChange}
            placeholder="Search sector..."
            className="h-8 text-xs w-full bg-input/30"
          />
        </div>

        {/* Date Range Filters */}
        <div className="space-y-1.5 sm:col-span-2 md:col-span-1 lg:col-span-1">
          <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
            {t.mainDashboard?.table?.filterDateRange || "Rentang Tanggal"}
          </label>
          <div className="flex gap-2 items-center">
            <Input
              type="date"
              value={filters.date_from || ""}
              onChange={handleDateFromChange}
              className="h-8 text-[11px] w-full p-1 bg-input/30"
            />
            <span className="text-muted-foreground text-xs font-mono">-</span>
            <Input
              type="date"
              value={filters.date_to || ""}
              onChange={handleDateToChange}
              className="h-8 text-[11px] w-full p-1 bg-input/30"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2 border-t border-border/20">
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="text-xs text-muted-foreground hover:text-foreground shrink-0"
        >
          {t.mainDashboard?.table?.resetAll || "Reset"}
        </Button>
      </div>
    </div>
  );
}
