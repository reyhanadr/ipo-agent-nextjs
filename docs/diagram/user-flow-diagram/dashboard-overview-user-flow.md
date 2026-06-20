# Dashboard Overview — User Flow Diagram

> **Tujuan:** Mendeskripsikan alur interaksi user saat membuka halaman dashboard utama — mulai dari request data summary/metrics ke backend API hingga seluruh informasi utama (total dokumen, status jobs, statistik, recent activity, dan ringkasan penting) ditampilkan di frontend.

---

## User Flow Overview

```mermaid
flowchart LR
    subgraph ENTER["🚪 Enter"]
        D1["User buka halaman Dashboard"]
    end
    style ENTER fill:#d6eaf8,stroke:#2980b9

    subgraph LOAD["📡 Fetch"]
        D2["Frontend request metrics<br/>ke Backend API"]
    end
    style LOAD fill:#fdebd0,stroke:#e67e22

    subgraph AGGREGATE["⚙️ Aggregate"]
        D3["Backend baca materialized views<br/>+ Redis cache"]
    end
    style AGGREGATE fill:#d5f5e3,stroke:#27ae60

    subgraph DISPLAY["📊 Display"]
        D4["Dashboard tampilkan:<br/>Stats Cards, Activity Feed,<br/>Sector Chart, Recent Docs"]
    end
    style DISPLAY fill:#e8daef,stroke:#8e44ad

    D1 --> D2 --> D3 --> D4
```

---

## Sequence Diagram — Dashboard Initial Load

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend<br/>(Dashboard Page)
    participant API as Backend API
    participant MV as PostgreSQL<br/>Materialized Views
    participant Redis as Redis<br/>(Cache + Pub/Sub)

    User->>FE: Buka halaman /dashboard
    FE->>FE: Tampilkan skeleton loading<br/>(stats cards, chart placeholder, feed)

    Note over FE, Redis: ═══ Parallel Fetch ═══

    par Stats Cards
        FE->>API: GET /dashboard/stats
        API->>Redis: Cek cache dashboard:stats
        alt Cache Hit
            Redis-->>API: Cached stats (TTL 60s)
        else Cache Miss
            API->>MV: SELECT * FROM mv_system_stats
            MV-->>API: {total_documents, done_count, failed_count,<br/>processing_count, avg_confidence, buy_count, ...}
            API->>Redis: SET dashboard:stats (TTL 60s)
        end
        API-->>FE: 200 {total_documents: 42, done_count: 35,<br/>failed_count: 3, processing_count: 4,<br/>failure_rate_pct: 7.1, avg_confidence: 0.78,<br/>buy_count: 28, no_buy_count: 7}
        FE-->>User: 🧩 Render 4 Stats Cards:<br/>📄 Total: 42 | ✅ Done: 35<br/>⏳ Processing: 4 | ❌ Failed: 3

    and Activity Feed
        FE->>API: GET /dashboard/activity?limit=10
        API->>Redis: Cek cache dashboard:activity
        alt Cache Hit
            Redis-->>API: Cached activity
        else Cache Miss
            API->>MV: SELECT * FROM job ORDER BY updated_at DESC LIMIT 10
            MV-->>API: [{event_type, document_id, filename, timestamp, ...}]
            API->>Redis: SET dashboard:activity (TTL 30s)
        end
        API-->>FE: 200 {events: [{event_type: "JOB_COMPLETED", filename: "PT_ABC.pdf", ...}, ...]}
        FE-->>User: 📋 Render Activity Feed:<br/>"2 menit lalu — PT ABC selesai (BUY, 0.82)"<br/>"5 menit lalu — PT XYZ gagal (LLM Timeout)"

    and Recent Documents
        FE->>API: GET /dashboard/documents?sort_by=created_at&sort_dir=desc&page_size=5
        API->>MV: SELECT * FROM mv_document_summary ORDER BY created_at DESC LIMIT 5
        MV-->>API: [{document_id, filename, status, sector, decision, confidence, ...}]
        API-->>FE: 200 {items: [...], pagination: {page: 1, total_items: 42}}
        FE-->>User: 📑 Render Recent Documents table:<br/>| Nama | Sektor | Status | Keputusan | Confidence |

    and Analytics Summary
        FE->>API: GET /analytics/summary
        API->>MV: SELECT * FROM mv_system_stats
        MV-->>API: {top_sectors: ["Technology", "Finance", ...], avg_per: 18.5, avg_pbv: 2.8}
        API-->>FE: 200 {top_sectors: [...], avg_per: 18.5, avg_pbv: 2.8, ...}
        FE-->>User: 📊 Render Analytics Summary:<br/>Top Sectors, Avg PER, Avg PBV
    end

    %% ── SSE Connection ──
    FE->>API: GET /dashboard/stream (SSE)
    Note over FE, Redis: Koneksi SSE untuk real-time updates

    loop Real-time Events
        Redis-->>API: Pub/Sub dashboard:events → {event_type: "JOB_COMPLETED", ...}
        API-->>FE: SSE: data: {event_type: "JOB_COMPLETED", ...}
        FE->>FE: Update stats counter & activity feed<br/>tanpa full page reload
        FE-->>User: 🔔 Notifikasi inline: "PT DEF selesai diproses"
    end
```

---

## Dashboard Layout (Wireframe Mapping)

```mermaid
flowchart TD
    subgraph LAYOUT["🖥️ Dashboard Layout"]
        direction TB

        subgraph ROW1["Row 1 — Stats Cards"]
            CARD1["📄 Total Dokumen<br/>42"]
            CARD2["✅ Selesai<br/>35"]
            CARD3["⏳ Processing<br/>4"]
            CARD4["❌ Gagal<br/>3"]
            CARD5["⭐ Avg Confidence<br/>0.78"]
            CARD6["📈 BUY Ratio<br/>80%"]
        end

        subgraph ROW2["Row 2 — Charts & Feed"]
            CHART["📊 Sector Distribution<br/>(Bar Chart)"]
            FEED["📋 Activity Feed<br/>(10 events terbaru)"]
        end

        subgraph ROW3["Row 3 — Data Table"]
            TABLE["📑 Recent Documents Table<br/>(sortable, filterable, paginated)"]
        end
    end

    style ROW1 fill:#d6eaf8,stroke:#2980b9
    style ROW2 fill:#fdebd0,stroke:#e67e22
    style ROW3 fill:#d5f5e3,stroke:#27ae60
```

---

## State Transitions (Dashboard View)

```mermaid
stateDiagram-v2
    [*] --> INIT: User buka /dashboard
    INIT --> LOADING: Frontend mulai fetch
    LOADING --> PARTIALLY_LOADED: Stats cards + activity loaded
    LOADING --> ERROR: Network / server error
    PARTIALLY_LOADED --> FULLY_LOADED: Semua widget terisi
    FULLY_LOADED --> UPDATING: SSE event masuk
    UPDATING --> FULLY_LOADED: Widget diperbarui
    ERROR --> LOADING: User klik "Retry"
    FULLY_LOADED --> LOADING: User klik "Refresh"
    FULLY_LOADED --> [*]: User navigasi ke halaman lain
```

---

## API Endpoints Terkait

| Method | Path | Widget | Data |
|--------|------|--------|------|
| `GET` | `/dashboard/stats` | Stats Cards | `total_documents`, `done_count`, `failed_count`, `processing_count`, `failure_rate_pct`, `avg_processing_seconds`, `buy_count`, `no_buy_count`, `avg_confidence` |
| `GET` | `/dashboard/documents` | Recent Documents Table | `items[]`, `pagination` (filterable by status, sector, decision, date range) |
| `GET` | `/dashboard/activity` | Activity Feed | `events[]` (event_type, document_id, filename, timestamp, details) |
| `GET` | `/dashboard/stream` | Real-time SSE | Live events via Redis `dashboard:events` channel |
| `GET` | `/analytics/summary` | Analytics Summary | `top_sectors`, `avg_per`, `avg_pbv`, `most_common_anomaly` |

---

## Data Sources

| Data | Sumber | Refresh |
|------|--------|---------|
| Stats counters | `mv_system_stats` (Materialized View) | Setiap 15 menit via `pg_cron` |
| Activity feed | `job` table (langsung) | Real-time + cache Redis 30s |
| Document list | `mv_document_summary` (Materialized View) | Setiap 15 menit |
| Sector chart | `mv_sector_stats` (Materialized View) | Setiap 15 menit |
| Real-time events | Redis Pub/Sub `dashboard:events` | Instant |

---

## Quality Checklist

- [x] Sequence diagram mencakup parallel fetch (stats, activity, documents, analytics)
- [x] Skeleton loading state sebelum data tersedia
- [x] SSE connection untuk real-time update tanpa full reload
- [x] Redis caching layer untuk respons < 500ms
- [x] Materialized views untuk agregasi berat
- [x] State transitions: INIT → LOADING → LOADED → UPDATING → ERROR
- [x] Wireframe mapping dashboard layout
- [x] Semua endpoint Phase 6 Dashboard + Analytics tercakup
