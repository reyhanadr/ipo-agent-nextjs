import { Metadata } from "next";
import { AnalyticsPanel } from "@/components/analytics/analytics-panel";

export const metadata: Metadata = {
  title: "Analytics — IPO Agent",
};

export default function AnalyticsPage() {
  return <AnalyticsPanel />;
}
