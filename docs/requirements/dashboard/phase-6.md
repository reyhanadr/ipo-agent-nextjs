# Phase 6 — Cross-Document Analytics & Visualization — IPO Agent Frontend

## Overview

Phase 6 menghadirkan **panel Analytics**: visualisasi lintas-dokumen berbasis Recharts untuk membantu user memahami tren, distribusi, dan perbandingan IPO secara agregat. Meliputi tujuh endpoint analytics, delapan jenis chart interaktif, fitur **perbandingan side-by-side** hingga 5 dokumen, serta drill-down dari chart ke data tabel (Phase 5). Fase ini adalah penutup proyek sekaligus membuktikan nilai intelligence engine di atas data yang sudah diakumulasi dari Phase 1–5.

> **Penting:** Semua kalkulasi agregat (avg PER/PBV/DER, distribusi persentil, sector count) dikerjakan di backend (materialized views / on-demand query). Frontend **tidak** mengkalkulasi ulang — hanya visualisasi. Angka tampil dengan `--font-mono` + format `id-ID`.

---

## Goal & Scope

| In Scope | Out of Scope |
|----------|--------------|
| Panel Analytics (route `/analytics`) | Editing atau re-kalkulasi metrik |
| 7 endpoint `/analytics/*` + visualisasi | Cross-document RAG / multi-doc search |
| `GET /analytics/summary` → Metric Cards | Persistensi filter analytics server-side |
| `GET /analytics/sectors` → Bar Chart | — |
| `GET /analytics/valuation-benchmarks` → Distribution Chart | — |
| `GET /analytics/anomaly-patterns` → Donut Chart | — |
| `GET /analytics/timeline` → Line Chart (interval toggle) | — |
| `GET /analytics/fairness` → Pie Chart | — |
| `GET /analytics/compare` → Comparison Table (2–5 doc) | — |
| Drill-down chart → filter doc table (Phase 5) | — |
| Date range picker untuk timeline | — |
| Progressive chart rendering (parallel fetch) | — |

---

## Sub-Phases & Deliverables

### 6.1 Analytics Panel Shell

- Route `app/(dashboard)/analytics/page.tsx`.
- **Layout empat baris:**
  - Row 1: Metric Cards (avg PER, avg PBV, avg Confidence, total dokumen)
  - Row 2: Bar Chart Sector (kiri) + Line Chart Timeline (kanan) — interval toggle
  - Row 3: Box/Distribution Chart Valuation (kiri) + Donut Chart Anomali (kanan)
  - Row 4: Pie Chart Fairness (kiri) + Comparison Table area (kanan, conditional)
- Navigation link di sidebar: "Analytics" → `/analytics`.
- `AnalyticsProvider`: trigger parallel fetch semua endpoint saat panel mount.

**Deliverable:** shell analytics dengan 4-row grid + progressive loading.

### 6.2 Analytics Summary — Metric Cards

- `GET /analytics/summary` → `AnalyticsSummaryEnvelope`.
- Empat metric cards utama:

| Kartu | Field | Format |
|-------|-------|--------|
| Avg PER | `avg_per` | mono, 2 desimal + "×" |
| Avg PBV | `avg_pbv` | mono, 2 desimal + "×" |
| Avg Confidence | `avg_confidence` | mono, 2 desimal (0–1 → %) |
| Total Dokumen | `total_documents` | NumberTicker |

- Field tambahan: `most_common_anomaly` → badge kecil "Anomali Terbanyak: FINANCIAL_DISCREPANCY".
- `top_sectors[]` → mini horizontal bar (3 teratas).
- `buy_count` / `no_buy_count` → stacked pill "BUY 28 | NO BUY 7 | CAUTIOUS 7".
- `failure_rate_pct` → sub-label di bawah total (mis. "7.1% failure rate").

```typescript
const AnalyticsSummarySchema = z.object({
  total_documents: z.number().int(),
  done_count: z.number().int(),
  buy_count: z.number().int().nullable(),
  no_buy_count: z.number().int().nullable(),
  avg_confidence: z.number().nullable(),
  failure_rate_pct: z.number().nullable(),
  most_common_anomaly: z.string().nullable(),
  avg_per: z.number().nullable(),
  avg_pbv: z.number().nullable(),
  top_sectors: z.array(z.string()).nullable(),
  last_refreshed: z.string().nullable(),
});
```

**Deliverable:** 4 metric cards + summary stats lintas-dokumen.

### 6.3 Sector Distribution — Bar Chart

- `GET /analytics/sectors?min_count=2` → `SectorStatsEnvelope`.
- Recharts `BarChart` vertikal: sumbu X = sektor, sumbu Y = jumlah dokumen.
- Tooltip: nama sektor + count + avg PER + avg PBV.
- **Clickable bars:** klik sektor → set filter `sector` di doc table Phase 5 (`router.push('/dashboard?sector=...')`).
- `min_count` toggle: dropdown "Min dokumen: 2 / 5 / 10" → re-fetch dengan param berbeda.
- Warna bar: `secondary` (#0EA5E9); bar yang diklik → `accent` highlight.

**Deliverable:** sector bar chart interaktif + drill-down ke doc table.

### 6.4 Valuation Benchmarks — Distribution Chart

- `GET /analytics/valuation-benchmarks` → `ValuationBenchmarksEnvelope`.
- Tampilkan distribusi statistik PER, PBV, DER dengan Recharts `ComposedChart` (box plot simulated via BarChart + ErrorBar):
  - Min, P25, Median (P50), P75, Max per metrik.
  - Nilai avg ditandai dengan titik khusus.
- Tab toggle **PER / PBV / DER** → tampilkan distribusi metrik terpilih.
- Tooltip: "P25: 12.1× | Median: 18.5× | P75: 25.3×".
- `sample_size` ditampilkan sebagai sub-label: "Berdasarkan N dokumen".

```typescript
const ValuationBenchmarksSchema = z.object({
  per: z.object({
    p25: z.number().nullable(), p50: z.number().nullable(),
    p75: z.number().nullable(), avg: z.number().nullable(),
    min: z.number().nullable(), max: z.number().nullable(),
  }).nullable(),
  pbv: z.object({ /* sama */ }).nullable(),
  der: z.object({ /* sama */ }).nullable(),
  sample_size: z.number().int(),
});
```

**Deliverable:** distribution chart PER/PBV/DER dengan percentile visual.

### 6.5 Anomaly Patterns — Donut Chart

- `GET /analytics/anomaly-patterns` → `AnomalyPatternsEnvelope`.
- Recharts `PieChart` (donut mode): setiap kategori anomali = slice.
- **Kategori warna:**

| Kategori | Warna |
|----------|-------|
| `FINANCIAL_DISCREPANCY` | danger (#EF4444) |
| `RELATED_PARTY` | amber (#F59E0B) |
| `VALUATION_ANOMALY` | secondary (#0EA5E9) |
| `GOVERNANCE_RISK` | purple (#8B5CF6) |
| `DATA_INCONSISTENCY` | slate (#64748B) |

- Legend di bawah donut: nama + count + persentase.
- Center label: total anomali.
- **Clickable slice:** klik RELATED_PARTY → filter doc table by anomaly category (client-side via URL param jika didukung backend, atau tampilkan modal list dokumen).
- `documents_with_high_severity` → sub-label "N dokumen dengan anomali HIGH/CRITICAL".

**Deliverable:** donut chart anomali interaktif + severity summary.

### 6.6 Timeline — Line Chart

- `GET /analytics/timeline?interval=week` → `TimelineEnvelope`.
- Recharts `LineChart`: sumbu X = periode, sumbu Y = jumlah dokumen diproses.
- **Interval toggle** (ShadCN Tabs atau ToggleGroup): `day` / `week` (default) / `month` → re-fetch.
- **Date range picker** (ShadCN CalendarPicker): `from` + `to` → `date_from` & `date_to` param → re-fetch.
- Smooth animated transition saat data berubah (Recharts `animationDuration`).
- Tooltip: "Minggu ke-25 2026: 8 dokumen".
- Area fill di bawah line (Recharts `AreaChart`) dengan warna `secondary` transparan.

**Deliverable:** area line chart timeline dengan interval toggle + date range picker.

### 6.7 Fairness Distribution — Pie Chart

- `GET /analytics/fairness` → `FairnessDistributionEnvelope`.
- Recharts `PieChart` (pie biasa):
  - `IN_RANGE` → `accent` (#10B981)
  - `BELOW` → amber (#F59E0B)
  - `ABOVE` → danger (#EF4444)
- Label persentase di luar slice; legend dengan label Indonesia: "Wajar / Di Bawah / Di Atas".
- `total_with_data` sub-label: "N dari M dokumen memiliki data fairness".

**Deliverable:** pie chart distribusi fairness flag.

### 6.8 Document Comparison — Side-by-Side Table

- `GET /analytics/compare?ids=uuid1,uuid2,...` (2–5 dokumen) → `CompareEnvelope`.
- **Flow aktivasi:**
  1. User checklist baris di doc table Phase 5 (max 5 row).
  2. Floating action bar muncul: "2 dipilih — [Bandingkan]".
  3. Klik Bandingkan → modal/drawer `ComparisonModal` terbuka.
  4. Fetch `GET /analytics/compare?ids=...` (IDs dari checklist).
- **Tabel perbandingan:**

| Dimensi | PT A | PT B | PT C |
|---------|------|------|------|
| Sektor | Technology | Finance | Consumer |
| PER | 18.5× | 22.1× | 14.2× |
| PBV | 2.8× | 3.5× | 1.9× |
| DER | 0.85 | 1.20 | 0.60 |
| Market Cap | Rp 6,5T | Rp 12T | Rp 3,2T |
| Keputusan | SUBSCRIBE | CAUTIOUS | SUBSCRIBE |
| Confidence | 0.82 | 0.71 | 0.88 |
| Anomali | 2 HIGH | 1 CRITICAL | 0 |

- `comparison_dimensions[]` dari backend → kolom dinamis.
- Nilai terbaik/terburuk per metrik di-highlight (accent / danger).
- Tombol "Lihat Detail" per kolom → navigasi ke `/documents/{id}`.

```typescript
const CompareSchema = z.object({
  documents: z.array(z.object({
    document_id: z.string().uuid(),
    filename: z.string(),
    sector: z.string().nullable(),
    sub_sector: z.string().nullable(),
    per: z.number().nullable(),
    pbv: z.number().nullable(),
    der: z.number().nullable(),
    market_cap: z.number().nullable(),
    decision: z.enum(["SUBSCRIBE", "CAUTIOUS", "AVOID"]).nullable(),
    confidence: z.number().nullable(),
    anomaly_count: z.number().int().nullable(),
    high_severity_count: z.number().int().nullable(),
  })),
  comparison_dimensions: z.array(z.string()),
});
```

- Validasi: min 2 dokumen → tombol Bandingkan enabled; max 5 → checkbox ke-6 disabled dengan tooltip.

**Deliverable:** comparison modal dengan tabel dinamis, highlight terbaik/terburuk, max 5 dokumen.

### 6.9 Interactive Chart Interactions & Drill-down

- **Pattern seragam:** klik elemen chart → action terprediksi:
  - Bar / Slice → set filter di URL dashboard (`router.push`)
  - Hover → Recharts Tooltip custom (design token, mono angka)
  - Zoom/pan → Timeline chart dengan date range picker
- **Filter badge sync:** saat drill-down dari chart, breadcrumb "Analytics → Dashboard (Filter: Sector=Technology)" tampil di atas doc table.
- **Loading chart individual:** setiap chart punya loading state sendiri (Recharts ResponsiveContainer + Skeleton overlay); tidak block chart lain.
- **Error chart individual:** inline error `"Gagal memuat chart. [Coba Lagi]"` per chart.

**Deliverable:** setiap chart interaktif, loading/error mandiri, drill-down ke dashboard filter.

---

## Parallel Fetch Strategy

```mermaid
sequenceDiagram
    participant FE as Analytics Panel
    participant API as Backend

    Note over FE: Panel mount — semua fetch paralel

    par
        FE->>API: GET /analytics/summary
    and
        FE->>API: GET /analytics/sectors?min_count=2
    and
        FE->>API: GET /analytics/valuation-benchmarks
    and
        FE->>API: GET /analytics/anomaly-patterns
    and
        FE->>API: GET /analytics/timeline?interval=week
    and
        FE->>API: GET /analytics/fairness
    end

    Note over FE: Setiap chart render saat datanya tiba<br/>(progressive rendering)

    API-->>FE: summary → Metric Cards render
    API-->>FE: sectors → Bar Chart render
    API-->>FE: valuation-benchmarks → Distribution render
    API-->>FE: anomaly-patterns → Donut render
    API-->>FE: timeline → Line Chart render
    API-->>FE: fairness → Pie Chart render

    Note over FE: compare fetch hanya saat user pilih dokumen<br/>(on-demand, bukan initial load)
```

---

## API Endpoints (Phase 6)

| Method · Path | Hook | Visualisasi |
|---------------|------|-------------|
| `GET /analytics/summary` | `useAnalyticsSummary` | Metric Cards |
| `GET /analytics/sectors?min_count={n}` | `useSectorStats` | Bar Chart — Sector Distribution |
| `GET /analytics/valuation-benchmarks` | `useValuationBenchmarks` | Distribution Chart — PER/PBV/DER |
| `GET /analytics/anomaly-patterns` | `useAnomalyPatterns` | Donut Chart — Anomaly Categories |
| `GET /analytics/timeline?interval={i}&from={d}&to={d}` | `useAnalyticsTimeline` | Area Line Chart — Dokumen per Periode |
| `GET /analytics/fairness` | `useFairnessDistribution` | Pie Chart — Fairness Flag |
| `GET /analytics/compare?ids={csv}` | `useCompareDocuments` | Comparison Table |

---

## Chart State Machine

```mermaid
stateDiagram-v2
    [*] --> INIT: Panel dibuka
    INIT --> LOADING_ALL: Semua chart mulai fetch paralel

    state LOADING_ALL {
        SUMMARY_L: summary = loading
        SECTOR_L: sectors = loading
        VALUATION_L: valuation-benchmarks = loading
        ANOMALY_L: anomaly-patterns = loading
        TIMELINE_L: timeline = loading
        FAIRNESS_L: fairness = loading
    }

    LOADING_ALL --> PARTIALLY_LOADED: ≥1 chart selesai
    LOADING_ALL --> CHART_ERROR: Chart gagal load

    PARTIALLY_LOADED --> ALL_LOADED: Semua chart selesai

    ALL_LOADED --> CHART_UPDATING: User ubah parameter<br/>(interval, date range, min_count)
    CHART_UPDATING --> ALL_LOADED: Chart diperbarui

    CHART_ERROR --> CHART_UPDATING: User retry chart individual

    ALL_LOADED --> COMPARING: User pilih 2–5 dokumen + klik Bandingkan
    COMPARING --> COMPARE_LOADING: GET /analytics/compare
    COMPARE_LOADING --> COMPARE_READY: Data comparison tiba
    COMPARE_READY --> ALL_LOADED: Modal ditutup

    ALL_LOADED --> DRILLDOWN: User klik chart element
    DRILLDOWN --> [*]: Navigasi ke /dashboard?filter=...
```

---

## Data / Schema yang Terlibat (ringkas)

| Schema | Field kunci |
|--------|-------------|
| `AnalyticsSummaryEnvelope.data` | `avg_per, avg_pbv, avg_confidence, total_documents, buy_count, no_buy_count, most_common_anomaly, top_sectors, failure_rate_pct` |
| `SectorStatsEnvelope.data.sectors[]` | `sector, count, avg_per?, avg_pbv?, avg_confidence?` |
| `ValuationBenchmarksEnvelope.data` | `per{p25,p50,p75,avg,min,max}, pbv{...}, der{...}, sample_size` |
| `AnomalyPatternsEnvelope.data` | `total_anomalies, by_category[]{category,count,severity_breakdown?}, documents_with_any_anomaly, documents_with_high_severity` |
| `TimelineEnvelope.data` | `interval, series[]{period, count}` |
| `FairnessDistributionEnvelope.data` | `total_with_data, distribution{IN_RANGE,BELOW,ABOVE}` |
| `CompareEnvelope.data` | `documents[]{document_id,per,pbv,der,market_cap,decision,confidence,...}, comparison_dimensions[]` |

---

## Integration Notes

- **Recharts responsiveness:** semua chart dibungkus `<ResponsiveContainer width="100%" height={300}>`. Hindari hardcoded pixel di komponen chart.
- **Font mono angka:** tooltip Recharts custom `<CustomTooltip>` menggunakan `--font-mono` + `formatIDR` / `formatNumber` dari Phase 1.
- **Warna design token:** Recharts `fill`, `stroke` menggunakan CSS variable (`var(--color-secondary)`) via inline style atau konstanta token ts.
- **`staleTime`:** analytics data relatif stabil (`staleTime: 5 * 60_000`); tidak perlu refetch tiap focus.
- **Comparison checkout:** IDs dokumen disimpan di Zustand `useCompareStore` (non-persist); clear saat modal tutup atau navigasi.
- **Validasi compare:** frontend memvalidasi 2 ≤ ids.length ≤ 5 sebelum fetch; backend juga validasi (`400` bila tidak sesuai).
- **Date range:** gunakan ShadCN `Calendar` + `Popover`; format tanggal ISO `YYYY-MM-DD` untuk query param.
- **Empty analytics:** jika `total_documents < 2` → tampilkan banner "Analytics tersedia setelah minimal 2 dokumen selesai diproses."

---

## Component Struktur (Phase 6)

```
components/
└── analytics/
    ├── AnalyticsPanel.tsx           # Shell + grid layout
    ├── MetricCards.tsx              # Row 1 — 4 summary cards
    ├── SectorBarChart.tsx           # Row 2 kiri
    ├── TimelineAreaChart.tsx        # Row 2 kanan — interval toggle
    ├── ValuationDistributionChart.tsx # Row 3 kiri — PER/PBV/DER tab
    ├── AnomalyDonutChart.tsx        # Row 3 kanan
    ├── FairnessPieChart.tsx         # Row 4 kiri
    ├── ComparisonModal.tsx          # Row 4 kanan (conditional)
    ├── CompareFloatingBar.tsx       # Floating action bar saat ada checklist
    └── ChartErrorBoundary.tsx       # Shared per-chart error + retry
```

---

## Validation / Manual Test Checklist

- [ ] Semua 6 chart render dengan data nyata dari backend (bukan mock).
- [ ] Progressive rendering: chart yang selesai duluan langsung tampil; tidak menunggu semua.
- [ ] Metric cards menampilkan avg PER, avg PBV, avg Confidence, total dokumen dengan format mono.
- [ ] Klik bar sektor "Technology" → navigasi `/dashboard?sector=Technology` + doc table terfilter.
- [ ] `min_count` toggle 2/5/10 → sector bar chart diperbarui.
- [ ] Timeline interval toggle: Harian / Mingguan / Bulanan → chart diperbarui dengan animasi.
- [ ] Date range picker: pilih rentang 2026-01-01 → 2026-06-20 → timeline difilter.
- [ ] Tooltip angka menggunakan font mono dan format lokal `id-ID`.
- [ ] Donut anomali: slice terklik → filter dashboard (atau modal list dokumen terkait).
- [ ] Distribution chart: tab PER / PBV / DER → grafik berganti dengan data persentil yang benar.
- [ ] Fairness pie: IN_RANGE hijau, BELOW amber, ABOVE merah; label persentase muncul.
- [ ] Checklist 2 dokumen di doc table → floating bar "2 dipilih — [Bandingkan]" muncul.
- [ ] Checklist 6 dokumen → checkbox ke-6 disabled dengan tooltip "Maksimal 5 dokumen".
- [ ] Klik Bandingkan → modal comparison terbuka dengan tabel dinamis.
- [ ] Nilai terbaik per metrik di-highlight accent; terburuk di-highlight danger.
- [ ] Tombol "Lihat Detail" di comparison → navigasi ke `/documents/{id}`.
- [ ] Loading state per chart: skeleton/spinner tampil; chart lain tidak terpengaruh.
- [ ] Error state per chart: "Gagal memuat chart. [Coba Lagi]" → retry sukses.
- [ ] Empty analytics (< 2 dokumen DONE) → banner info muncul.
- [ ] Semua angka di tooltip / tabel menggunakan `--font-mono` + format `id-ID`.
- [ ] Tidak ada kalkulasi finansial di frontend; semua angka berasal dari backend.
