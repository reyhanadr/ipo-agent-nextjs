"use client";

import React, { useEffect, useState } from "react";
import { DocTableFilters } from "@/lib/api/schemas";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal, RotateCcw } from "lucide-react";
import { useTranslation } from "@/lib/stores/language.store";
import { TableFilters } from "./table-filters";
import { FilterBadge } from "../shared/filter-badge";

interface TableToolbarProps {
  filters: DocTableFilters;
  onChange: (patch: Partial<DocTableFilters>) => void;
}

export function TableToolbar({ filters, onChange }: TableToolbarProps) {
  const { t } = useTranslation();
  const [localSearch, setLocalSearch] = useState(filters.search || "");
  const [showFilters, setShowFilters] = useState(false);

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      if (localSearch !== (filters.search || "")) {
        onChange({ search: localSearch || undefined });
      }
    }, 300);

    return () => clearTimeout(handler);
  }, [localSearch, onChange, filters.search]);

  // Sync filters.search back to localSearch (e.g. when filters are reset)
  useEffect(() => {
    setLocalSearch(filters.search || "");
  }, [filters.search]);

  const activeFiltersCount = [
    filters.status,
    filters.sector,
    filters.decision,
    filters.fairness_flag,
    filters.date_from,
    filters.date_to,
  ].filter(Boolean).length;

  const hasAnyFilters = activeFiltersCount > 0 || !!filters.search;

  const handleRemoveFilter = (key: keyof DocTableFilters) => {
    onChange({ [key]: undefined });
  };

  const handleResetAll = () => {
    setLocalSearch("");
    onChange({
      status: undefined,
      sector: undefined,
      decision: undefined,
      fairness_flag: undefined,
      search: undefined,
      date_from: undefined,
      date_to: undefined,
      page: 1,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder={t.mainDashboard?.table?.search || "Cari dokumen..."}
            className="pl-9 h-9 text-xs w-full bg-card"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Button
            variant={showFilters ? "secondary" : "outline"}
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="h-9 gap-1.5 text-xs border-border/40 cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filters</span>
            {activeFiltersCount > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-secondary text-[10px] font-bold text-secondary-foreground px-1">
                {activeFiltersCount}
              </span>
            )}
          </Button>

          {hasAnyFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleResetAll}
              className="h-9 gap-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.mainDashboard?.table?.resetAll || "Reset"}</span>
            </Button>
          )}
        </div>
      </div>

      {/* Expandable Filter Grid */}
      {showFilters && (
        <TableFilters
          filters={filters}
          onChange={onChange}
          onReset={handleResetAll}
        />
      )}

      {/* Active Filter Chips */}
      {activeFiltersCount > 0 && (
        <div className="flex flex-wrap gap-2 items-center" aria-label="Active filters">
          {filters.status && (
            <FilterBadge
              label={t.mainDashboard?.table?.status || "Status"}
              value={filters.status}
              onRemove={() => handleRemoveFilter("status")}
            />
          )}
          {filters.decision && (
            <FilterBadge
              label={t.mainDashboard?.table?.decision || "Decision"}
              value={filters.decision}
              onRemove={() => handleRemoveFilter("decision")}
            />
          )}
          {filters.fairness_flag && (
            <FilterBadge
              label="Fairness"
              value={filters.fairness_flag}
              onRemove={() => handleRemoveFilter("fairness_flag")}
            />
          )}
          {filters.sector && (
            <FilterBadge
              label={t.mainDashboard?.table?.sector || "Sector"}
              value={filters.sector}
              onRemove={() => handleRemoveFilter("sector")}
            />
          )}
          {filters.date_from && (
            <FilterBadge
              label="From"
              value={filters.date_from}
              onRemove={() => handleRemoveFilter("date_from")}
            />
          )}
          {filters.date_to && (
            <FilterBadge
              label="To"
              value={filters.date_to}
              onRemove={() => handleRemoveFilter("date_to")}
            />
          )}
        </div>
      )}
    </div>
  );
}
