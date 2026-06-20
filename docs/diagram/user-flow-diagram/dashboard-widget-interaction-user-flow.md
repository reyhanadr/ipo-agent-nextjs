# Dashboard Widget Interaction — User Flow Diagram

> **Tujuan:** Mendeskripsikan seluruh interaksi user terhadap widget dan komponen dashboard — klik summary card membuka detail, filter data, ubah periode waktu, sortir tabel, refresh data, dan navigasi drill-down — serta bagaimana frontend mengirim request berdasarkan aksi user dan backend mengembalikan data yang diperbarui.

---

## User Flow Overview

```mermaid
flowchart LR
    subgraph VIEW["👀 Lihat"]
        W1["User lihat dashboard"]
    end
    style VIEW fill:#d6eaf8,stroke:#2980b9

    subgraph INTERACT["🖱️ Interaksi"]
        W2["Klik / Filter / Sort /<br/>Ubah Periode / Refresh"]
    end
    style INTERACT fill:#fdebd0,stroke:#e67e22

    subgraph REQUEST["📡 Request"]
        W3["Frontend kirim request<br/>dengan params baru"]
    end
    style REQUEST fill:#d5f5e3,stroke:#27ae60

    subgraph UPDATE["🔄 Update"]
        W4["Dashboard perbarui<br/>widget terkait"]
    end
    style UPDATE fill:#e8daef,stroke:#8e44ad

    W1 --> W2 --> W3 --> W4
```

---

## Sequence Diagram — Widget Interactions

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend<br/>(Dashboard)
    participant API as Backend API
    participant DB as PostgreSQL + MV
    participant Redis as Redis

    Note over User, Redis: Dashboard dalam state FULLY_LOADED

    %% ── 1. KLIK STATS CARD → FILTER ──
    User->>FE: Klik Stats Card "✅ Selesai: 35"
    FE->>FE: Set filter: status=DONE<br/>Highlight card "Selesai"
    FE->>API: GET /dashboard/documents?status=DONE&page=1&page_size=20
    API->>DB: SELECT * FROM mv_document_summary WHERE status='DONE'
    DB-->>API: 35 rows (paginated)
    API-->>FE: 200 {items: [...], pagination: {page:1, total_items:35}}
    FE-->>User: 📑 Tabel difilter: hanya dokumen DONE<br/>Badge: "Filter: Status = Selesai ✕"

    User->>FE: Klik badge "✕" untuk hapus filter
    FE->>FE: Reset filter status
    FE->>API: GET /dashboard/documents?page=1&page_size=20
    API-->>FE: 200 — semua dokumen
    FE-->>User: 📑 Tabel kembali menampilkan semua

    %% ── 2. FILTER MULTI-KRITERIA ──
    User->>FE: Pilih filter: Sektor = "Technology"<br/>+ Keputusan = "BUY"<br/>+ Tanggal: 2026-01-01 s/d 2026-06-20
    FE->>API: GET /dashboard/documents?<br/>sector=Technology&decision=BUY&<br/>date_from=2026-01-01&date_to=2026-06-20&<br/>page=1&page_size=20
    API->>DB: SELECT ... WHERE sector ILIKE '%Technology%'<br/>AND decision='BUY' AND created_at BETWEEN ...
    DB-->>API: 12 rows
    API-->>FE: 200 {items: [12 docs], pagination: {total_items: 12}}
    FE-->>User: 📑 Tabel menampilkan 12 dokumen Technology + BUY<br/>Badge filter bar: "Sektor: Technology ✕ | Keputusan: BUY ✕ | 2026-01-01–2026-06-20 ✕"

    %% ── 3. SORTIR TABEL ──
    User->>FE: Klik header kolom "Confidence"
    FE->>FE: sort_by = confidence, sort_dir = desc (toggle)
    FE->>API: GET /dashboard/documents?sort_by=confidence&sort_dir=desc&page=1
    API->>DB: SELECT ... ORDER BY confidence DESC
    DB-->>API: Data terurut
    API-->>FE: 200 — sorted results
    FE-->>User: 🔽 Tabel terurut confidence tertinggi → terendah<br/>Indikator panah ▼ di header kolom

    User->>FE: Klik lagi header "Confidence"
    FE->>FE: sort_dir = asc
    FE->>API: GET /dashboard/documents?sort_by=confidence&sort_dir=asc
    API-->>FE: 200 — ascending
    FE-->>User: 🔼 Tabel terurut confidence terendah → tertinggi

    %% ── 4. PAGINATION ──
    User->>FE: Klik "Next →" (page 2)
    FE->>API: GET /dashboard/documents?page=2&page_size=20
    API->>DB: SELECT ... LIMIT 20 OFFSET 20
    DB-->>API: 20 rows
    API-->>FE: 200 {items: [...], pagination: {page:2, total_pages:3}}
    FE-->>User: 📑 Halaman 2 dari 3 (item 21–40 dari 42)

    %% ── 5. KLIK ROW → DETAIL ──
    User->>FE: Klik row dokumen "PT Maju Bersama Tbk"
    FE->>FE: Navigasi ke /documents/{id}/overview
    FE->>API: GET /documents/{id}/overview
    API->>DB: SELECT aggregated data dari semua domain
    DB-->>API: {company, ipo, valuation, recommendation, anomalies, ...}
    API-->>FE: 200 — document overview
    FE-->>User: 📄 Halaman detail dokumen:<br/>Profil, IPO, Valuasi, Rekomendasi, Anomali

    User->>FE: Klik "← Kembali ke Dashboard"
    FE->>FE: Kembali ke /dashboard<br/>Gunakan cached state (tidak re-fetch)

    %% ── 6. SEARCH ──
    User->>FE: Ketik "Maju" di search box
    FE->>FE: Debounce 300ms
    FE->>API: GET /dashboard/documents?search=Maju&page=1
    API->>DB: SELECT ... WHERE filename ILIKE '%Maju%'
    DB-->>API: 3 rows
    API-->>FE: 200 — search results
    FE-->>User: 🔍 Hasil pencarian: 3 dokumen mengandung "Maju"

    %% ── 7. REFRESH ──
    User->>FE: Klik tombol "Refresh" / pull-to-refresh
    FE->>FE: Tampilkan subtle loading indicator di atas
    FE->>API: Parallel re-fetch semua widget (preserve filter)
    API-->>FE: Updated data
    FE->>FE: Smooth update — transisi data lama → baru
    FE-->>User: ✅ "Data diperbarui — 10:35:22 WIB"

    %% ── 8. PERIODE WAKTU (CHART) ──
    User->>FE: Ubah periode chart: "Bulanan" → "Mingguan"
    FE->>API: GET /analytics/timeline?interval=week
    API->>DB: SELECT date_trunc('week', created_at), COUNT(*)<br/>GROUP BY week ORDER BY week
    DB-->>API: Weekly aggregation
    API-->>FE: 200 {interval: "week", series: [{period: "2026-W25", count: 8}, ...]}
    FE-->>User: 📊 Chart berubah dari batang bulanan → mingguan
```

---

## Interaksi Widget — Ringkasan

```mermaid
flowchart TD
    START["Dashboard LOADED"] --> WIDGETS

    subgraph WIDGETS["🎛️ Widget Interactions"]
        direction TB

        CARD["📊 Stats Card Click"]
        CARD --> CARD_ACTION["Filter dokumen by status terkait"]

        FILTER["🔍 Filter Bar"]
        FILTER --> FILTER_ACTION["Multi-criteria filter:<br/>status, sector, decision,<br/>fairness_flag, date range"]

        SORT["↕️ Table Header Click"]
        SORT --> SORT_ACTION["Sortir by kolom:<br/>created_at, confidence,<br/>processing_seconds, per, pbv"]

        SEARCH["🔎 Search Box"]
        SEARCH --> SEARCH_ACTION["Full-text search on filename<br/>(debounced 300ms)"]

        ROW["📄 Table Row Click"]
        ROW --> ROW_ACTION["Navigasi ke /documents/{id}/overview"]

        PAGINATE["⏩ Pagination"]
        PAGINATE --> PAGINATE_ACTION["page=1..N, page_size=20"]

        CHART["📈 Chart Period"]
        CHART --> CHART_ACTION["Ubah interval: day/week/month"]

        REFRESH["🔄 Refresh"]
        REFRESH --> REFRESH_ACTION["Re-fetch all widgets<br/>(preserve active filters)"]
    end

    CARD_ACTION --> API_CALL["API Call + Update Widget"]
    FILTER_ACTION --> API_CALL
    SORT_ACTION --> API_CALL
    SEARCH_ACTION --> API_CALL
    ROW_ACTION --> API_CALL
    PAGINATE_ACTION --> API_CALL
    CHART_ACTION --> API_CALL
    REFRESH_ACTION --> API_CALL

    API_CALL --> RESULT{"Response"}
    RESULT -->|"200 OK"| UPDATE["✅ Update widget +<br/>update URL query params"]
    RESULT -->|"Error"| ERR["❌ Tampilkan toast error<br/>widget tetap di state lama"]

    style WIDGETS fill:#f4f6f7,stroke:#7f8c8d
```

---

## URL State Synchronization

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend Router
    participant API as Backend

    Note over FE: Setiap filter/sort/page disimpan di URL query params<br/>sehingga bookmarkable & shareable

    User->>FE: Filter: status=DONE, sector=Technology, sort=confidence_desc
    FE->>FE: Update URL:<br/>/dashboard?status=DONE&sector=Technology&sort_by=confidence&sort_dir=desc&page=1

    User->>FE: Bookmark / share URL
    Note over User, FE: User lain buka URL yang sama

    FE->>FE: Parse query params dari URL
    FE->>API: GET /dashboard/documents?status=DONE&sector=Technology&sort_by=confidence&sort_dir=desc&page=1
    API-->>FE: Filtered results
    FE-->>User: Dashboard dengan filter yang sama persis

    User->>FE: Navigasi ke detail → kembali
    FE->>FE: Restore filter dari URL (browser back/forward compatible)
    FE->>API: GET /dashboard/documents?... (sama)
    FE-->>User: Filter & sort tetap seperti sebelumnya
```

---

## Frontend State Management per Widget

| Widget | State Shape | User Actions | API Re-fetch Trigger |
|--------|------------|--------------|---------------------|
| **Stats Cards** | `{data, loading, error}` | Klik card → filter | Initial load, SSE event, manual refresh |
| **Document Table** | `{items[], pagination, filters, sort, loading, error}` | Sort header, filter bar, search, pagination, klik row | Any param change (debounced search) |
| **Activity Feed** | `{events[], loading, error}` | Scroll (infinite scroll), retry | Initial load, SSE event, retry |
| **Sector Chart** | `{series[], interval, loading, error}` | Ubah interval, klik bar | Interval change, refresh |
| **Timeline Chart** | `{series[], interval, loading, error}` | Ubah interval (day/week/month), date range | Interval or range change |

---

## API Endpoints Terkait

| Method | Path | Parameter | Widget |
|--------|------|-----------|--------|
| `GET` | `/dashboard/stats` | — | Stats Cards |
| `GET` | `/dashboard/documents` | `status`, `sector`, `decision`, `fairness_flag`, `search`, `date_from`, `date_to`, `sort_by`, `sort_dir`, `page`, `page_size` | Document Table |
| `GET` | `/dashboard/activity` | `limit` | Activity Feed |
| `GET` | `/analytics/sectors` | `min_count` | Sector Chart |
| `GET` | `/analytics/timeline` | `interval`, `from`, `to` | Timeline Chart |
| `GET` | `/documents/{id}/overview` | — | Detail Page (drill-down) |

---

## Quality Checklist

- [x] Sequence diagram mencakup 8 jenis interaksi widget
- [x] Filter multi-kriteria (status, sector, decision, date range) + badge removable
- [x] Sortir tabel (asc/desc toggle) dengan indikator visual
- [x] Search dengan debounce 300ms
- [x] Pagination dengan state halaman
- [x] Klik row → drill-down ke detail dokumen → kembali (preserve state)
- [x] Chart periode waktu (day/week/month toggle)
- [x] Refresh manual + pull-to-refresh
- [x] URL state synchronization (bookmarkable, shareable, back/forward compatible)
- [x] Frontend state shape per widget
