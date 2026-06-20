# Dashboard Data Loading & State — User Flow Diagram

> **Tujuan:** Mendeskripsikan seluruh alur loading dan state management dashboard — dari initial load, empty state (belum ada data), success/loaded, hingga error/retry — serta bagaimana frontend menangani setiap transisi state untuk pengalaman user yang responsif.

---

## User Flow Overview

```mermaid
flowchart LR
    subgraph INIT["🚪 Init"]
        L1["User masuk dashboard"]
    end
    style INIT fill:#d6eaf8,stroke:#2980b9

    subgraph FETCH["📡 Fetch"]
        L2["Frontend request<br/>parallel API calls"]
    end
    style FETCH fill:#fdebd0,stroke:#e67e22

    subgraph STATE["🔄 State Resolution"]
        L3["Resolve: Loading →<br/>Empty / Loaded / Error"]
    end
    style STATE fill:#d5f5e3,stroke:#27ae60

    subgraph ACTION["🎯 Action"]
        L4["User lihat / retry / navigasi"]
    end
    style ACTION fill:#e8daef,stroke:#8e44ad

    L1 --> L2 --> L3 --> L4
```

---

## Sequence Diagram — Full State Lifecycle

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend<br/>(Dashboard)
    participant API as Backend API
    participant DB as PostgreSQL + MV
    participant Redis as Redis

    %% ── INIT ──
    User->>FE: Buka /dashboard

    %% ── LOADING STATE ──
    FE->>FE: Set state = LOADING
    FE-->>User: 🔲 Skeleton UI:<br/>▬▬▬▬▬ Stats cards (pulse animation)<br/>▬▬▬▬▬ Activity feed (shimmer)<br/>▬▬▬▬▬ Document table (placeholder rows)

    FE->>API: GET /dashboard/stats
    FE->>API: GET /dashboard/documents?page=1&page_size=20
    FE->>API: GET /dashboard/activity?limit=10
    FE->>API: GET /analytics/summary

    Note over FE, Redis: Parallel requests — mana yang selesai duluan langsung dirender

    %% ── PARTIAL LOAD (STATS READY) ──
    API->>DB: SELECT * FROM mv_system_stats
    DB-->>API: Data stats tersedia
    API-->>FE: 200 OK — stats data
    FE->>FE: Set statsWidget = LOADED
    FE-->>User: ✅ Stats cards muncul:<br/>📄 42 | ✅ 35 | ⏳ 4 | ❌ 3

    %% ── EMPTY STATE ──
    API->>DB: SELECT * FROM mv_document_summary
    DB-->>API: 0 rows returned
    API-->>FE: 200 {items: [], total_items: 0}
    FE->>FE: Set docTable = EMPTY
    FE-->>User: 📭 Empty State:<br/>"Belum ada dokumen yang diproses."<br/>[Upload Dokumen Pertama]

    Note over FE, User: User baru pertama kali pakai —<br/>belum ada dokumen

    %% ── ERROR STATE ──
    API->>DB: SELECT * FROM job ORDER BY ...
    DB-->>API: ERROR: connection timeout
    API-->>FE: 500 Internal Server Error
    FE->>FE: Set activityFeed = ERROR
    FE-->>User: ❌ Error State (activity feed):<br/>"Gagal memuat aktivitas terbaru."<br/>[Coba Lagi]

    %% ── RETRY ──
    User->>FE: Klik "Coba Lagi" pada activity feed
    FE->>FE: Set activityFeed = LOADING (inline)
    FE->>API: GET /dashboard/activity?limit=10 (retry)
    API->>DB: SELECT * FROM job ORDER BY ...
    DB-->>API: [{event_type: "JOB_COMPLETED", ...}, ...]
    API-->>FE: 200 OK
    FE->>FE: Set activityFeed = LOADED
    FE-->>User: 📋 Activity feed muncul dengan data

    %% ── FULLY LOADED ──
    Note over FE: Semua widget resolved:<br/>stats=LOADED, docTable=EMPTY,<br/>activity=LOADED, analytics=LOADED
    FE->>FE: Set dashboard = LOADED
    FE-->>User: 🎉 Dashboard siap digunakan

    %% ── SSE CONNECTION ──
    FE->>API: GET /dashboard/stream (SSE)
    Note over FE, Redis: Background SSE — tidak mengubah state utama

    opt User upload dokumen baru dari halaman lain
        Redis-->>API: dashboard:events → JOB_CREATED
        API-->>FE: SSE: {event_type: "JOB_CREATED", filename: "PT_XYZ.pdf"}
        FE->>FE: docTable: EMPTY → LOADING → LOADED (1 item)
        FE-->>User: 🔔 "PT_XYZ.pdf mulai diproses"<br/>Tabel dokumen diperbarui otomatis
    end
```

---

## State Diagram — Per Widget & Global

```mermaid
stateDiagram-v2
    [*] --> INIT

    state INIT {
        [*] --> SKELETON: Mount component
    }

    state "Dashboard Global State" as GLOBAL {
        SKELETON --> LOADING: Fetch started

        state LOADING {
            STATS_PENDING: statsWidget = LOADING
            DOCS_PENDING: docTable = LOADING
            ACTIVITY_PENDING: activityFeed = LOADING
            ANALYTICS_PENDING: analyticsWidget = LOADING
        }

        LOADING --> PARTIALLY_LOADED: ≥1 widget resolved

        state PARTIALLY_LOADED {
            STATS_OK: statsWidget = LOADED
            DOCS_EMPTY: docTable = EMPTY
            ACTIVITY_ERR: activityFeed = ERROR
            ANALYTICS_OK: analyticsWidget = LOADED
        }

        PARTIALLY_LOADED --> FULLY_LOADED: All widgets resolved (LOADED or EMPTY)
        PARTIALLY_LOADED --> ERROR: All widgets failed

        FULLY_LOADED --> REFRESHING: User pull-to-refresh / klik refresh
        REFRESHING --> FULLY_LOADED: Data updated
        REFRESHING --> PARTIALLY_LOADED: Partial update

        ERROR --> LOADING: User klik "Retry All"
    }

    LOADING --> ERROR: Network fatal / 500
    PARTIALLY_LOADED --> FULLY_LOADED: Retry widget sukses
    FULLY_LOADED --> [*]: User navigasi away
```

---

## Empty State Detail

```mermaid
flowchart TD
    EMPTY_TYPE{"Tipe Empty State"}

    EMPTY_TYPE -->|"Belum ada dokumen"| EMPTY_DOCS["📭 Zero State<br/>────────────────<br/>🔍 Belum ada dokumen IPO<br/>yang diproses.<br/><br/>[Upload Prospektus Pertama] →<br/>diarahkan ke halaman Upload"]
    EMPTY_TYPE -->|"Belum ada aktivitas"| EMPTY_ACTIVITY["📋 Empty Feed<br/>────────────────<br/>📝 Belum ada aktivitas.<br/>Aktivitas akan muncul setelah<br/>dokumen mulai diproses."]
    EMPTY_TYPE -->|"Belum ada data analytics"| EMPTY_ANALYTICS["📊 No Data<br/>────────────────<br/>📈 Data analytics akan tersedia<br/>setelah minimal 2 dokumen<br/>selesai diproses."]

    style EMPTY_DOCS fill:#fdebd0,stroke:#e67e22
    style EMPTY_ACTIVITY fill:#d6eaf8,stroke:#2980b9
    style EMPTY_ANALYTICS fill:#e8daef,stroke:#8e44ad
```

---

## Error & Retry Flow Detail

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend
    participant API as Backend API

    Note over FE: Widget dalam state ERROR

    alt Retry per Widget
        User->>FE: Klik "Coba Lagi" pada widget activity feed
        FE->>FE: activityFeed: ERROR → LOADING (inline spinner)
        FE->>API: GET /dashboard/activity?limit=10 (retry)
        alt Retry Sukses
            API-->>FE: 200 OK
            FE->>FE: activityFeed: LOADING → LOADED
            FE-->>User: ✅ Data aktivitas muncul
        else Retry Gagal Lagi
            API-->>FE: 500 / timeout
            FE->>FE: activityFeed: LOADING → ERROR (retry_count: 2)
            FE-->>User: ❌ "Masih gagal. Coba lagi nanti."<br/>[Coba Lagi] [Laporkan]
        end
    end

    alt Retry Global (Refresh Halaman)
        User->>FE: Pull-to-refresh / F5
        FE->>FE: Reset all widgets → LOADING
        FE->>API: Parallel re-fetch semua endpoint
        API-->>FE: Responses masuk bertahap
        FE-->>User: Dashboard reload bertahap
    end

    alt Retry Global Gagal Total
        FE->>API: Semua request gagal (network down)
        FE->>FE: Global state → ERROR
        FE-->>User: 🚫 Full-page Error:<br/>"Tidak dapat terhubung ke server."<br/>[Coba Lagi] [Diagnostik]
        User->>FE: Klik "Coba Lagi"
        FE->>API: Re-fetch all
    end
```

---

## Loading Strategies

| Strategi | Deskripsi | Digunakan Pada |
|----------|-----------|----------------|
| **Skeleton UI** | Placeholder berbentuk pulsating box sesuai layout konten akhir | Stats cards, chart area, table rows |
| **Optimistic UI** | Tampilkan data cached duluan, refresh di background | Stats (cache Redis 60s), recent docs |
| **Progressive Rendering** | Render widget satu per satu sesuai urutan response API | Semua widget (stats → activity → docs → analytics) |
| **Inline Spinner** | Spinner kecil di dalam widget saat retry individual | Retry per widget |
| **Stale-While-Revalidate** | Tampilkan data lama, fetch baru, update jika berbeda | SSE events → update counter |

---

## Quality Checklist

- [x] Mencakup 4 state: LOADING, LOADED/SUCCESS, EMPTY, ERROR
- [x] Skeleton UI untuk initial loading
- [x] Empty state dibedakan per konteks (belum ada dokumen vs belum ada aktivitas vs belum ada analytics)
- [x] Retry granular: per-widget retry AND global retry
- [x] Progressive rendering — widget yang selesai duluan langsung dirender
- [x] SSE untuk update real-time tanpa reload penuh
- [x] State diagram menunjukkan transisi antar state
- [x] Error state menampilkan pesan deskriptif + action button
