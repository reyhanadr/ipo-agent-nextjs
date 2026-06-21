"use client";

import React, { createContext, useContext } from "react";
import { ComparisonModal } from "./comparison-modal";

interface AnalyticsContextType {}

const AnalyticsContext = createContext<AnalyticsContextType | null>(null);

export function useAnalyticsContext() {
  const context = useContext(AnalyticsContext);
  return context;
}

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  return (
    <AnalyticsContext.Provider value={{}}>
      <div className="space-y-8 pb-12 select-none relative">
        {children}
        <ComparisonModal />
      </div>
    </AnalyticsContext.Provider>
  );
}
