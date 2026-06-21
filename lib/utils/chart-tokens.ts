// Memetakan design tokens ke nilai hex yang bisa dipakai Recharts
export const CHART_COLORS = {
  secondary: "#0EA5E9",   // --secondary (sky-blue) — default bar/line
  accent: "#10B981",      // --accent (emerald) — positive/IN_RANGE
  muted: "#64748B",       // --muted (slate)
  destructive: "#EF4444", // --destructive (red) — danger/ABOVE/HIGH
  amber: "#F59E0B",       // warning/BELOW
  purple: "#8B5CF6",      // governance risk
  
  // Anomaly categories (mapping semantik)
  anomaly: {
    FINANCIAL_DISCREPANCY: "#EF4444",
    RELATED_PARTY: "#F59E0B",
    VALUATION_ANOMALY: "#0EA5E9",
    GOVERNANCE_RISK: "#8B5CF6",
    DATA_INCONSISTENCY: "#64748B",
  } as Record<string, string>,
  
  // Fairness categories
  fairness: {
    IN_RANGE: "#10B981",
    BELOW: "#F59E0B",
    ABOVE: "#EF4444",
  } as Record<string, string>,
  
  // Sequential palette (untuk multi-series)
  series: ["#0EA5E9", "#10B981", "#8B5CF6", "#F59E0B", "#EF4444"],
} as const;

// Tooltip style config (reusable)
export const CHART_TOOLTIP_STYLE = {
  backgroundColor: "hsl(var(--card))",
  border: "1px solid hsl(var(--border))",
  borderRadius: "8px",
  fontFamily: "var(--font-mono)",
};

// Shared Recharts props
export const CHART_GRID_PROPS = {
  strokeDasharray: "3 3",
  stroke: "hsl(var(--border))",
  opacity: 0.5,
};
