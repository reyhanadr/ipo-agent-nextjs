# Document Extraction & Jobs — User Flow Diagram

> **Tujuan:** Mendeskripsikan alur interaksi user dalam memantau proses ekstraksi entitas dari dokumen — mulai dari job dibuat, progress dipantau, hingga seluruh entitas (company profile, IPO detail, financial, affiliate, ownership, rekomendasi) berhasil diekstrak dan ditampilkan.

---

## User Flow Overview

```mermaid
flowchart LR
    subgraph TRIGGER["🚀 Trigger"]
        B1["Job dibuat setelah upload"]
    end
    style TRIGGER fill:#d6eaf8,stroke:#2980b9

    subgraph MONITOR["👀 Monitor"]
        B2["User pantau progress via dashboard"]
    end
    style MONITOR fill:#fdebd0,stroke:#e67e22

    subgraph ENTITIES["🧩 Entities"]
        B3["Tiap entitas sukses diekstrak<br/>muncul di UI"]
    end
    style ENTITIES fill:#d5f5e3,stroke:#27ae60

    subgraph COMPLETE["✅ Complete"]
        B4["Semua hasil ditampilkan"]
    end
    style COMPLETE fill:#e8daef,stroke:#8e44ad

    B1 --> B2 --> B3 --> B4
```

---

## Sequence Diagram — Extraction Progress & Entity Display

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend<br/>(Dashboard)
    participant API as Backend API
    participant Graph as LangGraph<br/>Orchestrator
    participant LLM as LLM Providers<br/>(Ollama / Gemini / OpenAI)
    participant DB as PostgreSQL<br/>+ pgvector

    Note over User, DB: ═══ JOB DIMULAI (setelah upload) ═══

    %% ── Initial State ──
    FE->>API: GET /api/v1/jobs/{job_id}<br/>(Authorization: Bearer <token>)
    API->>DB: SELECT job WHERE id={job_id}
    API-->>FE: {id, document_id, stage: null,<br/> status: "QUEUED", progress: 0,<br/> error: null, created_at, updated_at}
    FE-->>User: Tampilkan card job:<br/>"Dokumen dalam antrian..."

    %% ── PARSING ──
    Graph->>DB: Update job → RUNNING (10%)
    Graph->>Graph: parse_document_node()
    Note over Graph: LlamaParse: PDF → Markdown
    Graph->>DB: INSERT parsed_content
    Graph->>DB: INSERT doc_chunk (chunking + embedding)
    Graph->>DB: Update job → stage=PARSE, progress=30%

    FE->>API: GET /api/v1/jobs/{job_id}/stream (SSE)<br/>(Authorization: Bearer <token>)
    API-->>FE: data: {job_id, status: "RUNNING",<br/> progress: 30}<br/>data: {job_id, status: "RUNNING",<br/> progress: 30, stage: "PARSE"}
    FE-->>User: ⏳ "Dokumen terparse — 80+ chunk dibuat"

    %% ── PARALLEL EXTRACTION ──
    Note over Graph, LLM: Fan-out ke 4 agent paralel

    par Company Profile Agent
        Graph->>LLM: extract_company_profile<br/>(parsed_markdown)
        LLM-->>Graph: {exec_summary, business_pillars, history}
        Graph->>DB: Query doc_chunk untuk grounding
    and IPO Detail Agent
        Graph->>LLM: extract_ipo_detail<br/>(parsed_markdown)
        LLM-->>Graph: {sector, shares_offered, offering_price, ...}
        Graph->>DB: Query doc_chunk untuk grounding
    and Financial & Valuation Agent
        Graph->>LLM: extract_financial_valuation<br/>(parsed_markdown)
        LLM-->>Graph: {financial_statement, fund_allocation, valuation_metric}
        Graph->>DB: Query doc_chunk untuk grounding
    and Affiliate & Ownership Agent
        Graph->>LLM: extract_affiliate_relation<br/>(parsed_markdown)
        LLM-->>Graph: {affiliate_relation, ownership_structure}
        Graph->>DB: Query doc_chunk untuk grounding
    end

    Graph->>DB: Update job → stage=EXTRACT_PROFILE, progress=50%
    API-->>FE: data: {job_id, status: "RUNNING",<br/> progress: 50, stage: "EXTRACT_PROFILE"}
    FE-->>User: 🧩 "4 agen selesai mengekstrak data..."

    %% ── VALIDATION ──
    Graph->>Graph: validate_extraction_node()
    Note over Graph: Grounding check:<br/>cocokkan klaim dengan<br/>isi doc_chunk per halaman

    alt Validation Gagal (retry_count < 2)
        Graph->>LLM: Retry agent yang gagal grounding
        LLM-->>Graph: Hasil ekstraksi revisi
        Graph->>Graph: validate_extraction_node() ulang
    else Validation Lulus
        Graph->>DB: INSERT extraction_evidence
        Graph->>DB: Update job → stage=EXTRACT_IPO, progress=70%
        API-->>FE: data: {job_id, status: "RUNNING",<br/> progress: 70, stage: "EXTRACT_IPO"}
        FE-->>User: ✅ "Validasi selesai — semua data grounded"
    end

    %% ── SYNTHESIS ──
    Graph->>Graph: synthesize_recommendation_node()
    Note over Graph: Hitung confidence score<br/>Grounding × 0.6 + Completeness × 0.4<br/>Generate WORST/MODERATE/BEST scenarios<br/>Detect anomalies & red flags

    Graph->>DB: Update job → stage=COMPLETED, progress=85%
    API-->>FE: data: {job_id, status: "RUNNING",<br/> progress: 85, stage: "COMPLETED"}
    FE-->>User: 📊 "Rekomendasi & skenario disusun..."

    %% ── PERSIST ──
    Graph->>DB: Persist 11 tabel hasil
    Graph->>DB: Update job → COMPLETED (100%)
    Graph->>DB: Update doc → COMPLETED
    API-->>FE: data: {job_id, status: "COMPLETED",<br/> progress: 100, stage: "COMPLETED"}
    FE-->>User: 🎉 "Ekstraksi selesai!"
```

---

## Entity Display Flow (Setelah Completed)

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend
    participant API as Backend API
    participant DB as PostgreSQL

    User->>FE: Klik tab "Profil Perusahaan"
    FE->>API: GET /api/v1/documents/{id}/result<br/>(Authorization: Bearer <token>)
    API->>DB: SELECT company_profile, ipo_detail
    API-->>FE: {company_profile: {exec_summary, business_pillars,<br/> history, source_pages, ...},<br/> ipo_detail: {sector, shares_offered,<br/> offering_price, fairness_flag, ...}}
    FE-->>User: 📋 Tampilkan profil + detail IPO

    User->>FE: Klik tab "Finansial"
    FE->>API: GET /api/v1/documents/{id}/financials<br/>(Authorization: Bearer <token>)
    API->>DB: SELECT financial_statement, fund_allocation
    API-->>FE: {financial_statement: [{period_label, revenue,<br/> gross_profit, net_profit, dividend, currency,<br/> source_pages}],<br/> fund_allocation: [{purpose, percentage, nominal,<br/> source_pages}]}
    FE-->>User: 📈 Tampilkan tabel finansial multi-periode

    User->>FE: Klik tab "Valuasi"
    FE->>API: GET /api/v1/documents/{id}/valuation<br/>(Authorization: Bearer <token>)
    API->>DB: SELECT valuation_metric
    API-->>FE: {valuation_metric: {per, pbv, der, market_cap,<br/> calc_inputs, computed_by, source_pages}}
    FE-->>User: 💰 Tampilkan metrik: PER 14.44×, PBV 3.2×

    User->>FE: Klik tab "Kepemilikan"
    FE->>API: GET /api/v1/documents/{id}/ownership<br/>(Authorization: Bearer <token>)
    API->>DB: SELECT ownership_structure, dilution_analysis
    API-->>FE: {ownership_structure: [{holder_name, holder_type,<br/> share_count, ownership_pct, snapshot: PRE_IPO/POST_IPO,<br/> source_figure}],<br/> dilution_analysis: [{holder_name, pre_shares, pre_pct,<br/> post_shares, post_pct, dilution_pct}]}
    FE-->>User: 🏢 Tampilkan struktur sebelum & sesudah IPO

    User->>FE: Klik tab "Afiliasi"
    FE->>API: GET /api/v1/documents/{id}/affiliates<br/>(Authorization: Bearer <token>)
    API->>DB: SELECT affiliate_relation
    API-->>FE: {affiliate_relation: [{entity_a, entity_b,<br/> relation_type, description, source_pages}]}
    FE-->>User: 🔗 Tampilkan peta relasi afiliasi

    User->>FE: Klik tab "Evidence"
    FE->>API: GET /api/v1/documents/{id}/evidence<br/>(Authorization: Bearer <token>)
    API->>DB: SELECT extraction_evidence
    API-->>FE: {extraction_evidence: [{field_ref, claimed_value,<br/> source_pages, grounded, confidence, note}]}
    FE-->>User: 📋 Tampilkan confidence score per field

    User->>FE: Klik tab "Rekomendasi"
    FE->>API: GET /api/v1/documents/{id}/recommendation<br/>(Authorization: Bearer <token>)
    API->>DB: SELECT recommendation
    API-->>FE: {decision: SUBSCRIBE/CAUTIOUS/AVOID,<br/> confidence, summary, reasoning,<br/> review_status: PENDING/APPROVED/OVERRIDDEN,<br/> reviewed_by, disclaimer}
    FE-->>User: 🟢 SUBSCRIBE (confidence: 0.82)

    User->>FE: Klik "Skenario"
    FE->>API: GET /api/v1/documents/{id}/scenarios<br/>(Authorization: Bearer <token>)
    API->>DB: SELECT scenario
    API-->>FE: {scenarios: [{kind: WORST/MODERATE/BEST,<br/> narrative, key_drivers, basis}]}
    FE-->>User: 📉📊📈 Tampilkan 3 skenario proyeksi

    User->>FE: Klik "Anomali"
    FE->>API: GET /api/v1/documents/{id}/anomalies<br/>(Authorization: Bearer <token>)
    API->>DB: SELECT anomaly
    API-->>FE: {anomalies: [{category, severity, description,<br/> evidence_ref}]}
    FE-->>User: 🚨 Tampilkan red flags (jika ada)
```

---

## Job States (Dashboard View)

```mermaid
stateDiagram-v2
    [*] --> QUEUED: Job dibuat
    QUEUED --> RUNNING: Worker mulai
    RUNNING --> PARSE: parse_document_node()
    PARSE --> EXTRACT_PROFILE: 4 agent paralel
    EXTRACT_PROFILE --> EXTRACT_IPO: Grounding check
    EXTRACT_IPO --> EXTRACT_PROFILE: Retry ungrounded field
    EXTRACT_IPO --> COMPLETED: Semua grounded + persist
    COMPLETED --> [*]

    QUEUED --> FAILED: Error sistem
    RUNNING --> FAILED: Error parsing/LLM
    PARSE --> FAILED: Error parsing/LLM
    EXTRACT_PROFILE --> FAILED: Error LLM/tool
```

---

## Ringkasan Interaksi

| # | Tab / Section | Endpoint API | Auth | Entity yang Ditampilkan |
|---|---------------|-------------|------|--------------------------|
| 1 | **Dashboard Job** | `GET /api/v1/jobs/{id}` | Bearer | Status, progress, stage, error |
| 2 | **Profil Perusahaan** | `GET /api/v1/documents/{id}/result` | Bearer | `company_profile`, `ipo_detail` |
| 3 | **Finansial** | `GET /api/v1/documents/{id}/financials` | Bearer | `financial_statement`, `fund_allocation` |
| 4 | **Valuasi** | `GET /api/v1/documents/{id}/valuation` | Bearer | `valuation_metric` (PER, PBV, DER) |
| 5 | **Kepemilikan** | `GET /api/v1/documents/{id}/ownership` | Bearer | `ownership_structure` (PRE_IPO/POST_IPO) + `dilution_analysis` |
| 6 | **Afiliasi** | `GET /api/v1/documents/{id}/affiliates` | Bearer | `affiliate_relation` |
| 7 | **Rekomendasi** | `GET /api/v1/documents/{id}/recommendation` | Bearer | `recommendation` (SUBSCRIBE/CAUTIOUS/AVOID) + `review_status` |
| 8 | **Skenario** | `GET /api/v1/documents/{id}/scenarios` | Bearer | `scenarios` (WORST/MODERATE/BEST) |
| 9 | **Anomali** | `GET /api/v1/documents/{id}/anomalies` | Bearer | `anomalies` (red flags) |
| 10 | **Evidence** | `GET /api/v1/documents/{id}/evidence` | Bearer | `extraction_evidence` (grounding + confidence) |
| 11 | **Laporan Lengkap** | `GET /api/v1/documents/{id}/report` | Bearer | Semua entity + rekomendasi + disclaimer |
| 12 | **HITL Review** | `POST /api/v1/documents/{id}/review` | Bearer | Submit APPROVED/OVERRIDDEN |

---

## Quality Checklist

- [x] Menggambarkan alur ekstraksi dari QUEUED hingga COMPLETED
- [x] Menampilkan 4 agen paralel (company, IPO, financial, affiliate)
- [x] Mencakup validation loop + retry logic
- [x] Menampilkan entity display per-tab setelah completed
- [x] State machine diagram dengan stages sesuai OpenAPI (PARSE → EXTRACT_PROFILE → EXTRACT_IPO → COMPLETED)
- [x] Security: BearerAuth di setiap request API
- [x] Response format job sesuai OpenAPI (id, document_id, stage, status, progress, error)
- [x] SSE data format sesuai spec: {job_id, status, progress, stage, error}
- [x] Ringkasan endpoint → entity mapping + Auth column
