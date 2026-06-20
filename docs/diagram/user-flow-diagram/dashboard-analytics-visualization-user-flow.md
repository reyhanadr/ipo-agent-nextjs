# Dashboard Analytics & Visualization — User Flow Diagram

> **Tujuan:** Mendeskripsikan alur user saat melihat grafik atau visualisasi data analytics — mulai dari request data analytics ke backend, agregasi/perhitungan di sisi server, hingga hasil ditampilkan dalam bentuk chart, tabel, dan metric cards — serta interaksi filter dan perubahan parameter yang memperbarui visualisasi.

---

## User Flow Overview

```mermaid
flowchart LR
    subgraph EXPLORE["🔍 Explore"]
        A1["User buka panel Analytics"]
    end
    style EXPLORE fill:#d6eaf8,stroke:#2980b9

    subgraph QUERY["📡 Query"]
        A2["Frontend request data<br/>dengan parameter"]
    end
    style QUERY fill:#fdebd0,stroke:#e67e22

    subgraph COMPUTE["⚙️ Compute"]
        A3["Backend agregasi dari<br/>Materialized Views"]
    end
    style COMPUTE fill:#d5f5e3,stroke:#27ae60

    subgraph VISUALIZE["📊 Visualize"]
        A4["Render Chart / Table /<br/>Metric Cards"]
    end
    style VISUALIZE fill:#e8daef,stroke:#8e44ad

    A1 --> A2 --> A3 --> A4
```

---

## Sequence Diagram — Analytics Panel Load & Interaction

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend<br/>(Analytics Panel)
    participant API as Backend API
    participant MV as PostgreSQL<br/>Materialized Views
    participant Redis as Redis Cache

    User->>FE: Buka panel "Analytics" dari sidebar

    Note over FE, Redis: ═══ INITIAL LOAD (Parallel) ═══

    par Analytics Summary
        FE->>API: GET /analytics/summary
        API->>MV: SELECT * FROM mv_system_stats
        MV-->>API: {total_documents, buy_count, no_buy_count,<br/>avg_confidence, avg_per, avg_pbv,<br/>most_common_anomaly, top_sectors}
        API-->>FE: 200
        FE-->>User: 📊 Summary Cards:<br/>📈 Avg PER: 18.5× | 📊 Avg PBV: 2.8×<br/>⭐ Avg Confidence: 0.78<br/>🔝 Top Sector: Technology (15 docs)

    and Sector Distribution
        FE->>API: GET /analytics/sectors?min_count=2
        API->>MV: SELECT * FROM mv_sector_stats<br/>WHERE doc_count >= 2
        MV-->>API: [{sector: "Technology", count: 15, avg_per: 22.1, avg_pbv: 3.5}, ...]
        API-->>FE: 200
        FE-->>User: 📊 Bar Chart — Sector Distribution:<br/>Technology ██████████ 15<br/>Finance     ██████ 9<br/>Consumer    ████ 6<br/>Energy      ███ 4

    and Valuation Benchmarks
        FE->>API: GET /analytics/valuation-benchmarks
        API->>MV: SELECT PERCENTILE_CONT(0.25/0.5/0.75)<br/>WITHIN GROUP (ORDER BY per/pbv/der)
        MV-->>API: {per: {p25: 12.1, p50: 18.5, p75: 25.3, avg: 19.2},<br/>pbv: {p25: 1.5, p50: 2.8, p75: 4.2, avg: 3.1},<br/>der: {p25: 0.3, p50: 0.7, p75: 1.2, avg: 0.8}}
        API-->>FE: 200
        FE-->>User: 📊 Box Plot / Distribution Chart:<br/>PER Distribution: min 5.2× → max 45.1×<br/>Median: 18.5× | IQR: 12.1–25.3×

    and Anomaly Patterns
        FE->>API: GET /analytics/anomaly-patterns
        API->>MV: SELECT category, severity, COUNT(*)
        MV-->>API: [{category: "FINANCIAL_DISCREPANCY", count: 18},<br/>{category: "RELATED_PARTY", count: 12}, ...]
        API-->>FE: 200
        FE-->>User: 📊 Donut Chart — Anomali:<br/>FINANCIAL_DISCREPANCY: 18 (40%)<br/>RELATED_PARTY: 12 (27%)<br/>VALUATION_ANOMALY: 8 (18%)<br/>GOVERNANCE_RISK: 5 (11%)<br/>Other: 2 (4%)

    and Fairness Distribution
        FE->>API: GET /analytics/fairness
        API->>MV: SELECT fairness_flag, COUNT(*)
        MV-->>API: {IN_RANGE: 28, BELOW: 4, ABOVE: 3}
        API-->>FE: 200
        FE-->>User: 📊 Pie Chart — Fairness:<br/>✅ IN_RANGE: 28 (80%)<br/>⚠️ BELOW: 4 (11%)<br/>⚠️ ABOVE: 3 (9%)

    and Timeline
        FE->>API: GET /analytics/timeline?interval=week
        API->>MV: SELECT date_trunc('week', created_at), COUNT(*)
        MV-->>API: [{period: "2026-W23", count: 5}, {period: "2026-W24", count: 8}, ...]
        API-->>FE: 200
        FE-->>User: 📈 Line Chart — Dokumen per Minggu:<br/>W23: 5 → W24: 8 → W25: 12
    end

    Note over FE: ═══ SEMUA CHART RENDERED ═══
```

---

## Interactive Chart Flow

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend<br/>(Chart Components)
    participant API as Backend API
    participant MV as Materialized Views

    Note over FE: Semua chart dalam state LOADED

    %% ── TIMELINE INTERVAL CHANGE ──
    User->>FE: Klik toggle "Mingguan" → "Harian"
    FE->>FE: timelineChart = LOADING (inline spinner pada chart)
    FE->>API: GET /analytics/timeline?interval=day&from=2026-05-01&to=2026-06-20
    API->>MV: Aggregate by day
    MV-->>API: [{period: "2026-06-20", count: 3}, ...]
    API-->>FE: 200 {interval: "day", series: [...]}
    FE->>FE: Re-render chart dengan transisi animasi
    FE-->>User: 📈 Line Chart — Dokumen per Hari

    %% ── SECTOR BAR CLICK → FILTER ──
    User->>FE: Klik bar "Technology" di Sector Chart
    FE->>FE: Set filter sector = "Technology"
    FE->>API: GET /dashboard/documents?sector=Technology&page=1&page_size=20
    API-->>FE: 200 — 15 dokumen Technology
    FE-->>User: 📑 Tabel dokumen difilter "Technology"<br/>+ Bar chart highlight bar "Technology"

    %% ── COMPARE DOCUMENTS ──
    User->>FE: Pilih 3 dokumen dari tabel (checkbox)
    User->>FE: Klik tombol "Bandingkan"
    FE->>API: GET /analytics/compare?ids=uuid1,uuid2,uuid3
    API->>MV: SELECT per-document data WHERE id IN (...)
    MV-->>API: [{document_id, filename, sector, per, pbv, der, decision, confidence}, ...]
    API-->>FE: 200 {documents: [...], comparison_dimensions: ["sector", "per", "pbv", "der", "decision"]}
    FE-->>User: 📊 Side-by-Side Comparison Table:<br/>| Metric | PT A | PT B | PT C |<br/>| PER | 18.5 | 22.1 | 14.2 |<br/>| PBV | 2.8 | 3.5 | 1.9 |<br/>| Decision | BUY | CAUTIOUS | BUY |

    %% ── ANOMALY CLICK → DRILL DOWN ──
    User->>FE: Klik slice "RELATED_PARTY (12)" di Donut Chart
    FE->>API: GET /dashboard/documents?search=&page=1 (client-side filter by anomaly_category)
    Note over FE: Filter tabel dokumen yang memiliki<br/>anomali RELATED_PARTY
    FE-->>User: 📑 12 dokumen dengan anomali RELATED_PARTY

    %% ── CHANGE DATE RANGE ──
    User->>FE: Pilih date range: 2026-01-01 → 2026-06-20
    FE->>API: GET /analytics/timeline?interval=week&from=2026-01-01&to=2026-06-20
    API-->>FE: 200 — filtered timeline
    FE->>API: GET /analytics/summary (re-fetch dengan date context jika didukung)
    FE-->>User: Semua chart diperbarui untuk periode yang dipilih
```

---

## Visualization Component Mapping

```mermaid
flowchart TD
    subgraph ANALYTICS["📊 Analytics Panel Layout"]
        direction TB

        subgraph ROW1["Row 1 — Metric Cards"]
            MC1["📈 Avg PER<br/>18.5×"]
            MC2["📊 Avg PBV<br/>2.8×"]
            MC3["⭐ Avg Confidence<br/>0.78"]
            MC4["📄 Total<br/>42 docs"]
        end

        subgraph ROW2["Row 2 — Main Charts"]
            SECTOR["📊 Bar Chart<br/>Sector Distribution<br/>(clickable bars)"]
            TIMELINE["📈 Line Chart<br/>Documents per Week<br/>(interval toggle)"]
        end

        subgraph ROW3["Row 3 — Secondary Charts"]
            VALUATION["📊 Box Plot<br/>PER / PBV / DER<br/>Distribution"]
            ANOMALY["🍩 Donut Chart<br/>Anomaly Categories<br/>(clickable slices)"]
        end

        subgraph ROW4["Row 4 — Fairness + Comparison"]
            FAIRNESS["🥧 Pie Chart<br/>Fairness Distribution<br/>(IN_RANGE/BELOW/ABOVE)"]
            COMPARE["📋 Comparison Table<br/>Side-by-side<br/>(multi-select + compare)"]
        end
    end

    style ROW1 fill:#d6eaf8,stroke:#2980b9
    style ROW2 fill:#fdebd0,stroke:#e67e22
    style ROW3 fill:#d5f5e3,stroke:#27ae60
    style ROW4 fill:#e8daef,stroke:#8e44ad
```

---

## State Transitions (Analytics View)

```mermaid
stateDiagram-v2
    [*] --> INIT: Buka panel Analytics
    INIT --> LOADING_CHARTS: Semua chart mulai fetch

    state LOADING_CHARTS {
        [*] --> SUMMARY_FETCH: summary endpoint
        [*] --> SECTOR_FETCH: sectors endpoint
        [*] --> VALUATION_FETCH: valuation-benchmarks
        [*] --> ANOMALY_FETCH: anomaly-patterns
        [*] --> FAIRNESS_FETCH: fairness
        [*] --> TIMELINE_FETCH: timeline
    }

    LOADING_CHARTS --> PARTIALLY_LOADED: ≥1 chart selesai
    LOADING_CHARTS --> CHART_ERROR: Chart gagal load

    PARTIALLY_LOADED --> ALL_LOADED: Semua chart selesai

    ALL_LOADED --> CHART_UPDATING: User ubah parameter (interval, date, filter)
    CHART_UPDATING --> ALL_LOADED: Chart diperbarui
    CHART_UPDATING --> CHART_ERROR: Update gagal

    CHART_ERROR --> CHART_UPDATING: User retry chart

    ALL_LOADED --> COMPARING: User pilih dokumen + klik "Bandingkan"
    COMPARING --> ALL_LOADED: Comparison table rendered

    ALL_LOADED --> [*]: User tutup panel
```

---

## API Endpoints Terkait

| Method | Path | Parameter | Visualization |
|--------|------|-----------|---------------|
| `GET` | `/analytics/summary` | — | Metric Cards (avg PER, avg PBV, avg confidence, top sectors) |
| `GET` | `/analytics/sectors` | `min_count` | Bar Chart — Sector Distribution |
| `GET` | `/analytics/valuation-benchmarks` | — | Box Plot / Distribution — PER, PBV, DER |
| `GET` | `/analytics/anomaly-patterns` | — | Donut Chart — Anomaly Categories |
| `GET` | `/analytics/timeline` | `interval` (day/week/month), `from`, `to` | Line Chart — Documents over Time |
| `GET` | `/analytics/fairness` | — | Pie Chart — Fairness Distribution |
| `GET` | `/analytics/compare` | `ids` (comma-separated, 2–5) | Comparison Table — Side-by-side |

---

## Data Aggregation Strategy

| Metric | Source | Method | Refresh |
|--------|--------|--------|---------|
| Avg PER / PBV / DER | `mv_system_stats` | Materialized View (AVG aggregation) | 15 menit |
| Sector distribution | `mv_sector_stats` | Materialized View (GROUP BY sector) | 15 menit |
| Valuation distribution (P25/P50/P75) | `mv_system_stats` | `PERCENTILE_CONT` window function | 15 menit |
| Anomaly patterns | `anomaly` table | `GROUP BY category, severity` (on-demand) | Real-time |
| Timeline | `document` table | `date_trunc` + `GROUP BY` (on-demand) | Real-time |
| Fairness distribution | `ipo_detail` table | `GROUP BY fairness_flag` (on-demand) | Real-time |
| Document comparison | `mv_document_summary` | `WHERE id IN (...)` | 15 menit |

---

## Quality Checklist

- [x] Mencakup 7 endpoint analytics + visualisasi masing-masing
- [x] Chart types: Bar, Line, Pie, Donut, Box Plot, Metric Cards, Comparison Table
- [x] Interactive: interval toggle, clickable bars/slices, date range picker, multi-select compare
- [x] State transitions: INIT → LOADING_CHARTS → LOADED → UPDATING → ERROR
- [x] Parallel fetch untuk semua chart (progressive rendering)
- [x] Drill-down dari chart ke data tabel (contoh: klik sector bar → filter tabel)
- [x] Side-by-side comparison 2–5 dokumen
- [x] Strategi agregasi data (materialized views vs on-demand query)
- [x] Layout wireframe mapping untuk komponen visualisasi
