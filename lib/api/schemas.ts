import { z } from "zod";

// Base processing status enum
export const IngestionStatusSchema = z.enum([
  "QUEUED",
  "PARSING",
  "PROCESSING",
  "COMPLETED",
  "FAILED",
]);

export type IngestionStatus = z.infer<typeof IngestionStatusSchema>;

// Document Schema
export const DocumentSchema = z.object({
  id: z.string().uuid(),
  filename: z.string(),
  mime_type: z.string(),
  status: IngestionStatusSchema,
  page_count: z.number().optional().nullable(),
  file_hash: z.string().optional().nullable(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export type Document = z.infer<typeof DocumentSchema>;

// Job Status & Stage schemas matching openapi.yaml
export const JobStatusSchema = z.enum([
  "QUEUED",
  "RUNNING",
  "COMPLETED",
  "FAILED",
]);

export type JobStatus = z.infer<typeof JobStatusSchema>;

export const JobStageSchema = z.enum([
  "PARSE",
  "EXTRACT_PROFILE",
  "EXTRACT_IPO",
  "COMPLETED",
]);

export type JobStage = z.infer<typeof JobStageSchema>;

// Job Schema
export const JobSchema = z.object({
  id: z.string().uuid(),
  document_id: z.string().uuid(),
  status: JobStatusSchema,
  stage: JobStageSchema.optional().nullable(),
  progress: z.number().min(0).max(100),
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.record(z.string(), z.any()).optional().nullable(),
  }).optional().nullable(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export type Job = z.infer<typeof JobSchema>;

// Job Stream Event Schema
export const JobStreamEventSchema = z.object({
  job_id: z.string().uuid(),
  status: JobStatusSchema,
  stage: JobStageSchema.optional().nullable(),
  progress: z.number().min(0).max(100),
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.record(z.string(), z.any()).optional().nullable(),
  }).optional().nullable(),
});

export type JobStreamEvent = z.infer<typeof JobStreamEventSchema>;

// Document Upload Response Data
export const DocumentUploadResponseDataSchema = z.object({
  document_id: z.string().uuid(),
  job_id: z.string().uuid(),
  status: IngestionStatusSchema,
  message: z.string(),
});

export type DocumentUploadResponseData = z.infer<
  typeof DocumentUploadResponseDataSchema
>;

// Retry Response Data Schema
export const RetryResponseDataSchema = z.object({
  document_id: z.string().uuid(),
  job_id: z.string().uuid(),
  status: z.string(),
  message: z.string(),
});

export type RetryResponseData = z.infer<typeof RetryResponseDataSchema>;

// --- PHASE 3 SCHEMAS & TYPES ---

// Source Pages Mapping Schema
export const SourcePagesSchema = z.record(z.string(), z.array(z.number())).optional().nullable();

// 1. Company Profile
export const CompanyProfileSchema = z.object({
  id: z.string().uuid(),
  document_id: z.string().uuid(),
  exec_summary: z.string().optional().nullable(),
  business_pillars: z.object({
    primary: z.array(z.string()),
    secondary: z.array(z.string()),
  }),
  history: z.string().optional().nullable(),
  source_pages: SourcePagesSchema,
  created_at: z.string().datetime(),
});

export type CompanyProfile = z.infer<typeof CompanyProfileSchema>;

// 2. IPO Detail
export const IPODetailSectorSchema = z.enum(["IN_RANGE", "BELOW", "ABOVE"]);
export type IPODetailSector = z.infer<typeof IPODetailSectorSchema>;

export const IPODetailSchema = z.object({
  id: z.string().uuid(),
  document_id: z.string().uuid(),
  sector: z.string().optional().nullable(),
  sub_sector: z.string().optional().nullable(),
  shares_offered: z.number().optional().nullable(),
  ownership_sold_pct: z.number().optional().nullable(),
  fairness_flag: z.enum(["IN_RANGE", "BELOW", "ABOVE"]).optional().nullable(),
  nominal_price: z.number().optional().nullable(),
  offering_price: z.number().optional().nullable(),
  final_price: z.number().optional().nullable(),
  source_pages: SourcePagesSchema,
  created_at: z.string().datetime(),
});

export type IPODetail = z.infer<typeof IPODetailSchema>;

// GET /documents/{id}/result Response Schema
export const ExtractionResultSchema = z.object({
  company_profile: CompanyProfileSchema.optional().nullable(),
  ipo_detail: IPODetailSchema.optional().nullable(),
});

export type ExtractionResult = z.infer<typeof ExtractionResultSchema>;

// 3. Financial Statement & Fund Allocation
export const FinancialStatementSchema = z.object({
  id: z.string().uuid(),
  document_id: z.string().uuid(),
  period_label: z.string().optional().nullable(),
  revenue: z.number().optional().nullable(),
  gross_profit: z.number().optional().nullable(),
  net_profit: z.number().optional().nullable(),
  dividend: z.number().optional().nullable(),
  currency: z.string().optional().nullable(),
  source_pages: SourcePagesSchema,
  created_at: z.string().datetime(),
});

export type FinancialStatement = z.infer<typeof FinancialStatementSchema>;

export const FundAllocationSchema = z.object({
  id: z.string().uuid(),
  document_id: z.string().uuid(),
  purpose: z.string().optional().nullable(),
  percentage: z.number().optional().nullable(),
  nominal: z.number().optional().nullable(),
  source_pages: SourcePagesSchema,
  created_at: z.string().datetime(),
});

export type FundAllocation = z.infer<typeof FundAllocationSchema>;

// GET /documents/{id}/financials Response Schema
export const FinancialsResponseSchema = z.object({
  financial_statement: z.array(FinancialStatementSchema),
  fund_allocation: z.array(FundAllocationSchema),
});

export type FinancialsResponse = z.infer<typeof FinancialsResponseSchema>;

// 4. Valuation Metrics
export const ValuationMetricSchema = z.object({
  id: z.string().uuid(),
  document_id: z.string().uuid(),
  market_cap: z.number().optional().nullable(),
  pbv: z.number().optional().nullable(),
  per: z.number().optional().nullable(),
  der: z.number().optional().nullable(),
  calc_inputs: z.object({
    equity: z.number(),
    net_profit: z.number(),
    total_debt: z.number(),
    shares_outstanding: z.number(),
  }),
  computed_by: z.string().optional().nullable(),
  source_pages: SourcePagesSchema,
  created_at: z.string().datetime(),
});

export type ValuationMetric = z.infer<typeof ValuationMetricSchema>;

// GET /documents/{id}/valuation Response Schema
export const ValuationResponseSchema = z.object({
  valuation_metric: ValuationMetricSchema.optional().nullable(),
});

export type ValuationResponse = z.infer<typeof ValuationResponseSchema>;

// 5. Ownership Structure & Dilution
export const HolderTypeSchema = z.enum(["CORPORATE", "INDIVIDUAL", "PUBLIC", "INSTITUTION"]);
export type HolderType = z.infer<typeof HolderTypeSchema>;

export const OwnershipStructureSchema = z.object({
  id: z.string().uuid(),
  document_id: z.string().uuid(),
  snapshot: z.enum(["PRE_IPO", "POST_IPO"]),
  holder_name: z.string().optional().nullable(),
  holder_type: HolderTypeSchema.optional().nullable(),
  share_count: z.number().optional().nullable(),
  ownership_pct: z.number().optional().nullable(),
  source_figure: z.string().optional().nullable(),
  created_at: z.string().datetime(),
});

export type OwnershipStructure = z.infer<typeof OwnershipStructureSchema>;

export const DilutionAnalysisSchema = z.object({
  holder_name: z.string(),
  pre_shares: z.number().optional().nullable(),
  pre_pct: z.number().optional().nullable(),
  post_shares: z.number().optional().nullable(),
  post_pct: z.number().optional().nullable(),
  dilution_pct: z.number().optional().nullable(),
});

export type DilutionAnalysis = z.infer<typeof DilutionAnalysisSchema>;

// GET /documents/{id}/ownership Response Schema
export const OwnershipResponseSchema = z.object({
  ownership_structure: z.array(OwnershipStructureSchema),
  dilution_analysis: z.array(DilutionAnalysisSchema),
});

export type OwnershipResponse = z.infer<typeof OwnershipResponseSchema>;

// 6. Affiliate Information
export const RelationTypeSchema = z.enum([
  "PARENT_SUBSIDIARY",
  "AFFILIATE",
  "JOINT_VENTURE",
  "ASSOCIATE",
  "CONTROLLED_ENTITY",
]);
export type RelationType = z.infer<typeof RelationTypeSchema>;

export const AffiliateRelationSchema = z.object({
  id: z.string().uuid(),
  document_id: z.string().uuid(),
  entity_a: z.string().optional().nullable(),
  entity_b: z.string().optional().nullable(),
  relation_type: RelationTypeSchema.optional().nullable(),
  description: z.string().optional().nullable(),
  source_pages: SourcePagesSchema,
  created_at: z.string().datetime(),
});

export type AffiliateRelation = z.infer<typeof AffiliateRelationSchema>;

// GET /documents/{id}/affiliates Response Schema
export const AffiliatesResponseSchema = z.object({
  affiliate_relation: z.array(AffiliateRelationSchema),
});

export type AffiliatesResponse = z.infer<typeof AffiliatesResponseSchema>;

// 7. Grounding Evidence
export const ExtractionEvidenceSchema = z.object({
  id: z.string().uuid(),
  document_id: z.string().uuid(),
  field_ref: z.string(),
  claimed_value: z.string().optional().nullable(),
  source_pages: SourcePagesSchema,
  grounded: z.boolean(),
  confidence: z.number().optional().nullable(),
  note: z.string().optional().nullable(),
  created_at: z.string().datetime(),
});

export type ExtractionEvidence = z.infer<typeof ExtractionEvidenceSchema>;

// GET /documents/{id}/evidence Response Schema
export const EvidenceResponseSchema = z.object({
  extraction_evidence: z.array(ExtractionEvidenceSchema),
});

export type EvidenceResponse = z.infer<typeof EvidenceResponseSchema>;

// 8. Recommendation & HITL
export const InvestmentDecisionSchema = z.enum(["SUBSCRIBE", "CAUTIOUS", "AVOID"]);
export type InvestmentDecision = z.infer<typeof InvestmentDecisionSchema>;

export const ReviewStatusSchema = z.enum(["PENDING", "APPROVED", "OVERRIDDEN"]);
export type ReviewStatus = z.infer<typeof ReviewStatusSchema>;

export const RecommendationResponseSchema = z.object({
  id: z.string().uuid(),
  document_id: z.string().uuid(),
  summary: z.string().optional().nullable(),
  decision: InvestmentDecisionSchema.optional().nullable(),
  reasoning: z.string().optional().nullable(),
  confidence: z.number().optional().nullable(),
  reviewed_by: z.string().optional().nullable(),
  review_status: ReviewStatusSchema,
  created_at: z.string().datetime(),
  disclaimer: z.string().optional().nullable(),
});

export type RecommendationResponse = z.infer<typeof RecommendationResponseSchema>;

// HITL Review Request Schema (for POST /documents/{id}/review)
export const HITLReviewRequestSchema = z.object({
  reviewed_by: z.string().min(1, "Nama analis wajib diisi"),
  status: z.enum(["APPROVED", "OVERRIDDEN"]),
  decision: InvestmentDecisionSchema.optional(),
  reasoning: z.string().optional(),
});

export type HITLReviewRequest = z.infer<typeof HITLReviewRequestSchema>;

// 9. Scenarios
export const ScenarioKindSchema = z.enum(["WORST", "MODERATE", "BEST"]);
export type ScenarioKind = z.infer<typeof ScenarioKindSchema>;

export const ScenarioItemSchema = z.object({
  id: z.string().uuid(),
  document_id: z.string().uuid(),
  kind: ScenarioKindSchema.optional().nullable(),
  narrative: z.string().optional().nullable(),
  key_drivers: z.record(z.string(), z.string()).optional().nullable(),
  basis: z.string().optional().nullable(),
  created_at: z.string().datetime(),
});

export type ScenarioItem = z.infer<typeof ScenarioItemSchema>;

// GET /documents/{id}/scenarios Response Schema
export const ScenariosResponseSchema = z.object({
  scenarios: z.array(ScenarioItemSchema),
});

export type ScenariosResponse = z.infer<typeof ScenariosResponseSchema>;

// 10. Anomalies & Red Flags
export const AnomalySeveritySchema = z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]);
export type AnomalySeverity = z.infer<typeof AnomalySeveritySchema>;

export const AnomalyItemSchema = z.object({
  id: z.string().uuid(),
  document_id: z.string().uuid(),
  category: z.string().optional().nullable(),
  severity: AnomalySeveritySchema.optional().nullable(),
  description: z.string().optional().nullable(),
  evidence_ref: z.record(z.string(), z.array(z.number())).optional().nullable(),
  created_at: z.string().datetime(),
});

export type AnomalyItem = z.infer<typeof AnomalyItemSchema>;

// GET /documents/{id}/anomalies Response Schema
export const AnomaliesResponseSchema = z.object({
  anomalies: z.array(AnomalyItemSchema),
});

export type AnomaliesResponse = z.infer<typeof AnomaliesResponseSchema>;

// 11. Full Report Compiled
export const FullReportResponseSchema = z.object({
  document_id: z.string().uuid(),
  company_profile: CompanyProfileSchema.optional().nullable(),
  ipo_detail: IPODetailSchema.optional().nullable(),
  financial_statement: z.array(FinancialStatementSchema),
  fund_allocation: z.array(FundAllocationSchema),
  valuation_metric: ValuationMetricSchema.optional().nullable(),
  affiliate_relation: z.array(AffiliateRelationSchema),
  ownership_structure: z.array(OwnershipStructureSchema),
  dilution_analysis: z.array(DilutionAnalysisSchema),
  anomalies: z.array(AnomalyItemSchema),
  recommendation: RecommendationResponseSchema.optional().nullable(),
  disclaimer: z.string().optional().nullable(),
});

export type FullReportResponse = z.infer<typeof FullReportResponseSchema>;

// Phase 4 — RAG Chat
export const CitationSchema = z.object({
  source: z.string(),
  page: z.number().nullable(),
  content_snippet: z.string(),
}).passthrough(); // tolerant: ignores extra fields like `distance`
export type Citation = z.infer<typeof CitationSchema>;

export const AskQuestionRequestSchema = z.object({
  question: z.string().min(3, "Minimal 3 karakter").max(1000, "Maksimal 1000 karakter"),
});
export type AskQuestionRequest = z.infer<typeof AskQuestionRequestSchema>;

export const AskQuestionResponseSchema = z.object({
  answer: z.string(),
  citations: z.array(CitationSchema),
});
export type AskQuestionResponse = z.infer<typeof AskQuestionResponseSchema>;

export const ChatMessageRoleSchema = z.enum(["user", "assistant"]);
export const ChatMessageStatusSchema = z.enum(["complete", "streaming", "error"]);
export const ChatMessageSchema = z.object({
  id: z.string(),
  role: ChatMessageRoleSchema,
  content: z.string(),
  citations: z.array(CitationSchema).optional(),
  status: ChatMessageStatusSchema.default("complete"),
  createdAt: z.string(),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

// --- PHASE 5 DASHBOARD SCHEMAS & TYPES ---

export const DashboardStatsSchema = z.object({
  total_documents: z.number().int(),
  done_count: z.number().int(),
  failed_count: z.number().int(),
  processing_count: z.number().int(),
  failure_rate_pct: z.number().nullable(),
  avg_processing_seconds: z.number().nullable(),
  buy_count: z.number().int().nullable(),
  no_buy_count: z.number().int().nullable(),
  avg_confidence: z.number().nullable(),
  last_refreshed: z.string().nullable(),
});

export type DashboardStats = z.infer<typeof DashboardStatsSchema>;

export const DashboardDocumentItemSchema = z.object({
  document_id: z.string().uuid(),
  filename: z.string(),
  status: IngestionStatusSchema,
  sector: z.string().nullable(),
  decision: InvestmentDecisionSchema.nullable(),
  confidence: z.number().nullable(),
  anomaly_count: z.number().int(),
  high_severity_count: z.number().int(),
  processing_seconds: z.number().nullable(),
  created_at: z.string().datetime(),
});

export type DashboardDocumentItem = z.infer<typeof DashboardDocumentItemSchema>;

export const PaginationMetaSchema = z.object({
  page: z.number().int(),
  page_size: z.number().int(),
  total_items: z.number().int(),
  total_pages: z.number().int(),
});

export type PaginationMeta = z.infer<typeof PaginationMetaSchema>;

export const DashboardDocumentsResponseSchema = z.object({
  documents: z.array(DashboardDocumentItemSchema),
  meta: PaginationMetaSchema,
});

export type DashboardDocumentsResponse = z.infer<typeof DashboardDocumentsResponseSchema>;

export const ActivityEventTypeSchema = z.enum([
  "JOB_CREATED",
  "JOB_STARTED",
  "PROGRESS_UPDATE",
  "JOB_COMPLETED",
  "JOB_FAILED",
  "JOB_RETRIED",
  "DOCUMENT_UPLOADED",
]);

export type ActivityEventType = z.infer<typeof ActivityEventTypeSchema>;

export const ActivityEventSchema = z.object({
  id: z.string().uuid().optional(),
  event_type: ActivityEventTypeSchema,
  document_id: z.string().uuid(),
  job_id: z.string().uuid().optional().nullable(),
  filename: z.string(),
  timestamp: z.string().datetime(),
  details: z.object({
    stage: JobStageSchema.optional().nullable(),
    progress: z.number().optional().nullable(),
    error_code: z.string().optional().nullable(),
    error_message: z.string().optional().nullable(),
    decision: InvestmentDecisionSchema.optional().nullable(),
    confidence: z.number().optional().nullable(),
    file_size_bytes: z.number().optional().nullable(),
  }).optional().nullable(),
});

export type ActivityEvent = z.infer<typeof ActivityEventSchema>;

export const DashboardStreamEventSchema = z.object({
  event_type: z.enum([
    "stats",
    "job_created",
    "job_started",
    "progress_update",
    "job_completed",
    "job_failed",
    "job_retried",
    "document_uploaded",
  ]),
  data: z.any(), // Since data can shape dynamically, let's keep it generic/flexible
});

export type DashboardStreamEvent = z.infer<typeof DashboardStreamEventSchema>;

export const DocumentOverviewSchema = z.object({
  document_id: z.string().uuid(),
  filename: z.string(),
  status: IngestionStatusSchema,
  company: z.object({
    name: z.string().nullable(),
    sector: z.string().nullable(),
  }).nullable(),
  ipo: z.object({
    offering_price: z.number().nullable(),
    shares_offered: z.number().int().nullable(),
  }).nullable(),
  valuation: z.object({
    per: z.number().nullable(),
    pbv: z.number().nullable(),
    market_cap: z.number().nullable(),
  }).nullable(),
  recommendation: z.object({
    decision: InvestmentDecisionSchema.nullable(),
    confidence: z.number().nullable(),
  }).nullable(),
  top_anomalies: z.array(z.object({
    category: z.string(),
    severity: AnomalySeveritySchema,
  })).nullable(),
  processing: z.object({
    seconds: z.number().nullable(),
  }).nullable(),
});

export type DocumentOverviewData = z.infer<typeof DocumentOverviewSchema>;

export interface DocTableFilters {
  status?: string;
  sector?: string;
  decision?: string;
  fairness_flag?: string;
  anomaly_category?: string; // added for Phase 6 drill-down
  search?: string;
  date_from?: string;
  date_to?: string;
  sort_by: string;          // default: "created_at"
  sort_dir: "asc" | "desc"; // default: "desc"
  page: number;             // default: 1
  page_size: number;        // default: 20;
}

export const ExportResponseSchema = z.object({
  format: z.enum(["json", "pdf"]),
  filename: z.string(),
  content: z.string(),
});

export type ExportResponse = z.infer<typeof ExportResponseSchema>;

// --- PHASE 6 ANALYTICS SCHEMAS & TYPES ---

export const AnalyticsSummarySchema = z.object({
  avg_per: z.number().nullable(),
  avg_pbv: z.number().nullable(),
  avg_confidence: z.number().nullable(),
  total_documents: z.number().int(),
  buy_count: z.number().int().nullable(),
  no_buy_count: z.number().int().nullable(),
  most_common_anomaly: z.string().nullable(),
  top_sectors: z.array(z.string()).nullable(),
  failure_rate_pct: z.number().nullable(),
});
export type AnalyticsSummary = z.infer<typeof AnalyticsSummarySchema>;

export const SectorStatItemSchema = z.object({
  sector: z.string(),
  count: z.number().int(),
  avg_per: z.number().nullable(),
  avg_pbv: z.number().nullable(),
  avg_confidence: z.number().nullable(),
});
export const SectorStatsSchema = z.object({
  sectors: z.array(SectorStatItemSchema),
});
export type SectorStatItem = z.infer<typeof SectorStatItemSchema>;
export type SectorStats = z.infer<typeof SectorStatsSchema>;

export const BenchmarkDimensionSchema = z.object({
  p25: z.number().nullable(),
  p50: z.number().nullable(),
  p75: z.number().nullable(),
  avg: z.number().nullable(),
  min: z.number().nullable(),
  max: z.number().nullable(),
});
export const ValuationBenchmarksSchema = z.object({
  per: BenchmarkDimensionSchema.nullable(),
  pbv: BenchmarkDimensionSchema.nullable(),
  der: BenchmarkDimensionSchema.nullable(),
  sample_size: z.number().int(),
});
export type BenchmarkDimension = z.infer<typeof BenchmarkDimensionSchema>;
export type ValuationBenchmarks = z.infer<typeof ValuationBenchmarksSchema>;

export const AnomalyPatternItemSchema = z.object({
  category: z.string(),
  count: z.number().int(),
});
export const AnomalyPatternsSchema = z.object({
  total_anomalies: z.number().int(),
  by_category: z.array(AnomalyPatternItemSchema),
  documents_with_high_severity: z.number().int(),
});
export type AnomalyPatternItem = z.infer<typeof AnomalyPatternItemSchema>;
export type AnomalyPatterns = z.infer<typeof AnomalyPatternsSchema>;

export const TimelineSeriesItemSchema = z.object({
  period: z.string(),
  count: z.number().int(),
});
export const AnalyticsTimelineSchema = z.object({
  interval: z.enum(["day", "week", "month"]),
  series: z.array(TimelineSeriesItemSchema),
});
export type TimelineSeriesItem = z.infer<typeof TimelineSeriesItemSchema>;
export type AnalyticsTimeline = z.infer<typeof AnalyticsTimelineSchema>;

export const FairnessDistributionSchema = z.object({
  total_with_data: z.number().int(),
  distribution: z.object({
    IN_RANGE: z.number().int(),
    BELOW: z.number().int(),
    ABOVE: z.number().int(),
  }),
});
export type FairnessDistribution = z.infer<typeof FairnessDistributionSchema>;

export const CompareDocumentItemSchema = z.object({
  document_id: z.string().uuid(),
  filename: z.string(),
  per: z.number().nullable(),
  pbv: z.number().nullable(),
  der: z.number().nullable(),
  market_cap: z.number().nullable(),
  decision: InvestmentDecisionSchema.nullable(),
  confidence: z.number().nullable(),
  anomaly_count: z.number().int(),
  sector: z.string().nullable(),
});
export const CompareResultSchema = z.object({
  documents: z.array(CompareDocumentItemSchema),
  comparison_dimensions: z.array(z.string()),
});
export type CompareDocumentItem = z.infer<typeof CompareDocumentItemSchema>;
export type CompareResult = z.infer<typeof CompareResultSchema>;


