# Phase 5 — Dashboard Core & Real-time Monitoring — IPO Agent Frontend

## Overview

Phase 5 membangun **Dashboard utama** sebagai command center IPO Agent: stats cards agregat, daftar dokumen dengan filter & sortir multi-kriteria, activity feed real-time via SSE, retry job gagal dari dashboard, document overview card, dan alur export. Fase ini juga mengimplementasikan **loading/empty/error states** secara menyeluruh serta **URL state synchronization** sehingga filter dapat di-bookmark dan dibagikan.

> **Penting:** Dashboard mengonsumsi endpoint `/dashboard/*` dan `/analytics/summary` yang keseluruhannya memakai pola BFF proxy (Phase 1). SSE `/dashboard/stream` diproxy sama seperti `/jobs/{id}/stream` pada Phase 2 — fetch + ReadableStream, bukan `EventSource` native. Lihat `system-requirements.md` Decision Point #2.

---

## Goal & Scope

| In Scope | Out of Scope |
|----------|--------------|
| Dashboard shell + 3-row layout | Cross-document analytics charts (Phase 6) |
| `GET /dashboard/stats` → Stats Cards | Editing entitas (Phase 3) |
| `GET /dashboard/documents` → Document Table (filter, sort, search, pagination) | RAG chat (Phase 4) |
| `GET /dashboard/activity` → Activity Feed | — |
| `GET /dashboard/stream` → SSE real-time events | — |
| `POST /dashboard/jobs/{id}/retry` → Retry dari dashboard | — |
| `GET /documents/{id}/overview` → Document Overview drill-down | — |
| `GET /documents/{id}/export` → Export JSON/PDF | — |
| Loading skeleton, empty state, error+retry granular | — |
| URL state sync (filter/sort/page bookmarkable) | — |

---

## Sub-Phases & Deliverables

### 5.1 Dashboard Shell & Route

- Route `app/(dashboard)/page.tsx` sebagai halaman dashboard utama.
- **Layout tiga baris:**
  - Row 1: Stats Cards (6 kartu)
  - Row 2: Activity Feed (kiri) + Analytics Summary mini (kanan, link ke Phase 6)
  - Row 3: Document Table (full width, paginated)
- Sidebar navigation: Dashboard · Upload · Analytics (Phase 6) · (per-document detail dari Phase 3/4).
- `DashboardProvider`: inisialisasi SSE connection dan distribusi events ke widget.

**Deliverable:** shell dashboard dengan layout grid responsif.

### 5.2 Stats Cards

- `GET /dashboard/stats` → `DashboardStats`.
- Enam kartu: **Total Dokumen**, **Selesai**, **Diproses**, **Gagal**, **Avg Confidence**, **BUY Ratio**.
- Klik kartu → set filter dokumen sesuai status/decision; kartu aktif di-highlight.
- Nilai numerik dirender dengan Magic UI `NumberTicker` (animasi count-up).
- Badge `failure_rate_pct` ≥ 10 → warna `danger`; 5–10 → `warning`.

```typescript
// Schema Zod (OpenAPI-aligned)
const DashboardStatsSchema = z.object({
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
```

**Deliverable:** 6 stats cards animasi count-up dengan klik-to-filter.

### 5.3 Document Table

- `GET /dashboard/documents` dengan parameter: `status`, `sector`, `decision`, `fairness_flag`, `search`, `date_from`, `date_to`, `sort_by`, `sort_dir`, `page`, `page_size`.
- **Kolom:** Nama File · Sektor · Status badge · Keputusan badge · Confidence bar · Anomali count · Waktu proses · Tanggal.
- **Filter bar** (ShadCN Popover + Combobox):
  - Status: QUEUED/PARSING/PROCESSING/COMPLETED/FAILED
  - Sektor: free text autocomplete
  - Keputusan: SUBSCRIBE/CAUTIOUS/AVOID
  - Fairness Flag: IN_RANGE/BELOW/ABOVE
  - Date range picker
- **Removable filter badge:** setiap filter aktif tampil sebagai chip `× Label`.
- **Search box:** `debounce(300ms)` → `search=` param.
- **Sortir:** klik header → `sort_by` + `sort_dir` toggle asc/desc; indikator panah ▲▼.
- **Pagination:** ShadCN Pagination; info "item 21–40 dari 42".
- Klik row → navigasi ke `/documents/{id}` (Phase 3/4 dashboard).

```typescript
// Filter state shape (Zustand slice atau TanStack Query params)
interface DocTableFilters {
  status?: string;
  sector?: string;
  decision?: string;
  fairness_flag?: string;
  search?: string;
  date_from?: string;
  date_to?: string;
  sort_by: string;          // default: "created_at"
  sort_dir: "asc" | "desc"; // default: "desc"
  page: number;             // default: 1
  page_size: number;        // default: 20
}
```

**Deliverable:** tabel dengan 8 jenis filter aktif, sortir, search, pagination.

### 5.4 Activity Feed

- `GET /dashboard/activity?limit=20` → `ActivityFeedEnvelope`.
- Timeline vertikal: ikon + warna per `event_type`, label waktu relatif (moment-ago).
- **Event types & visual:**

| event_type | Warna | Ikon Lucide | Konten |
|------------|-------|-------------|--------|
| `JOB_CREATED` | amber | `Clock` | Nama file + QUEUED |
| `JOB_STARTED` | secondary | `Loader2` (spin) | Nama + stage + progress |
| `PROGRESS_UPDATE` | secondary | `Activity` | Update progress bar inline |
| `JOB_COMPLETED` | accent | `CheckCircle2` | Nama + decision badge + confidence |
| `JOB_FAILED` | danger | `XCircle` | Nama + error code + **[Retry]** |
| `JOB_RETRIED` | amber | `RotateCcw` | Nama + label "(retry)" |
| `DOCUMENT_UPLOADED` | purple | `Upload` | Nama file + ukuran |

- Infinite scroll (intersection observer) untuk load lebih banyak event.

**Deliverable:** activity feed dengan 7 event types, warna semantik, progress inline.

### 5.5 Real-time SSE Dashboard Stream

- `GET /dashboard/stream` diproxy via BFF → fetch + ReadableStream.
- `useDashboardStream` hook: parse event SSE, distribusikan ke `queryClient` key:
  - `stats` event → invalidate `["dashboard", "stats"]`
  - `job_*` event → prepend/update `["dashboard", "activity"]` + update `["dashboard", "documents"]` row terkait
  - `document_uploaded` → prepend ke activity feed + refresh doc table
- Animasi **slide-in** (Motion) saat event baru masuk ke activity feed.
- Reconnect exponential backoff sama seperti `useJobStream` (Phase 2); shared util `parseSSE`.
- Cleanup `AbortController` saat unmount/route change.

```mermaid
sequenceDiagram
    participant Worker as ARQ Worker
    participant Redis as Redis Pub/Sub
    participant BFF as Next.js BFF
    participant Hook as useDashboardStream
    participant QC as QueryClient

    Worker->>Redis: PUBLISH dashboard:events {event_type, ...}
    Redis-->>BFF: Pub/Sub message
    BFF-->>Hook: SSE chunk (text/event-stream)
    Hook->>Hook: parseSSE → JobEvent
    Hook->>QC: setQueryData / invalidateQueries
    QC-->>UI: Re-render stats / activity / table
```

**Deliverable:** dashboard update otomatis tanpa refresh saat ada job baru/selesai/gagal.

### 5.6 Retry Job dari Dashboard

- `RetryButton` pada event `JOB_FAILED` di activity feed → konfirmasi ShadCN Dialog.
- `useRetryDashboardJob` → `POST /dashboard/jobs/{job_id}/retry` → `RetryJobEnvelope`.
- Setelah retry: update event di feed dari FAILED → QUEUED; SSE akan membawa update lanjutan.
- Sonner toast sukses/gagal.

**Deliverable:** retry job gagal dari activity feed tanpa pindah halaman.

### 5.7 Document Overview Drill-down

- Klik row dokumen di table → navigasi ke `/documents/{id}` (Phase 3 dashboard entity).
- **Alternative fast-path:** klik ikon "preview" → sheet/drawer `DocumentOverviewSheet`:
  - `GET /documents/{id}/overview` → `DocumentOverviewEnvelope`
  - Tampilkan ringkasan: company name, sector, keputusan+confidence, top 2 anomali, ownership snapshot, processing time.
  - Tombol "Buka Analisis Lengkap" → navigasi ke Phase 3 tab dashboard.

```typescript
// Schema mini — overview sheet
const DocumentOverviewSchema = z.object({
  document_id: z.string().uuid(),
  filename: z.string(),
  status: z.string(),
  company: z.object({ name: z.string().nullable(), sector: z.string().nullable() }).nullable(),
  ipo: z.object({ offering_price: z.number().nullable(), shares_offered: z.number().int().nullable() }).nullable(),
  valuation: z.object({ per: z.number().nullable(), pbv: z.number().nullable(), market_cap: z.number().nullable() }).nullable(),
  recommendation: z.object({ decision: z.enum(["SUBSCRIBE", "CAUTIOUS", "AVOID"]).nullable(), confidence: z.number().nullable() }).nullable(),
  top_anomalies: z.array(z.object({ category: z.string(), severity: z.string() })).nullable(),
  processing: z.object({ seconds: z.number().nullable() }).nullable(),
});
```

**Deliverable:** overview sheet cepat + navigasi ke full analysis.

### 5.8 Document Export

- `GET /documents/{id}/export?format=json|pdf` → `ExportEnvelope`.
- Trigger: tombol "Export" di overview sheet atau detail page.
- `format=json`: download file JSON; `format=pdf`: download blob PDF.
- Sonner toast "Mengunduh laporan..." saat request berjalan.
- Handle `409 Conflict`: dokumen belum COMPLETED → toast "Analisis belum selesai".

**Deliverable:** export JSON/PDF dari dashboard.

### 5.9 Loading / Empty / Error States

Setiap widget mengimplementasikan state masing-masing secara mandiri (progressive rendering):

| Widget | Loading | Empty | Error |
|--------|---------|-------|-------|
| Stats Cards | Skeleton pulse 6 kartu | — (tidak ada empty) | Toast + retry inline |
| Doc Table | Skeleton rows (5 baris placeholder) | "Belum ada dokumen. [Upload Pertama]" | Banner + Retry |
| Activity Feed | Skeleton 5 event | "Belum ada aktivitas." | Inline error + Coba Lagi |
| Overview Sheet | Spinner | — | Error message di dalam sheet |

- **Global error fallback:** jika semua widget gagal → full-page error dengan `[Refresh]`.
- **Retry granular:** setiap widget punya tombol `Coba Lagi` sendiri.
- **Stale-While-Revalidate:** TanStack Query `staleTime: 60_000`; data lama tetap tampil saat refresh background.

**Deliverable:** seluruh jalur loading/empty/error tertangani per widget.

### 5.10 URL State Synchronization

- Filter, sort, dan page state disimpan di URL query params via Next.js `useSearchParams` / `router.push`.
- Contoh URL: `/dashboard?status=COMPLETED&sector=Technology&sort_by=confidence&sort_dir=desc&page=2`.
- Back/forward browser → restore state penuh tanpa re-render berlebih.
- Share URL → penerima melihat dashboard dengan filter identik.

```typescript
// Hook pembantu
function useDashboardParams(): [DocTableFilters, (p: Partial<DocTableFilters>) => void] {
  const searchParams = useSearchParams();
  const router = useRouter();
  const filters = parseFiltersFromParams(searchParams);
  const setFilters = (patch: Partial<DocTableFilters>) => {
    const next = new URLSearchParams(searchParams.toString());
    Object.entries({ ...filters, ...patch }).forEach(([k, v]) => {
      if (v !== undefined && v !== null) next.set(k, String(v)); else next.delete(k);
    });
    router.push(`/dashboard?${next.toString()}`, { scroll: false });
  };
  return [filters, setFilters];
}
```

**Deliverable:** URL reflect state filter; bookmark & share berfungsi; back/forward konsisten.

---

## API Endpoints (Phase 5)

| Method · Path | Hook | Entity |
|---------------|------|--------|
| `GET /dashboard/stats` | `useDashboardStats` | `DashboardStats` |
| `GET /dashboard/documents` | `useDashboardDocuments` | `DashboardDocumentItem[]` + pagination |
| `GET /dashboard/activity` | `useDashboardActivity` | `ActivityEvent[]` |
| `GET /dashboard/stream` | `useDashboardStream` | SSE real-time events |
| `POST /dashboard/jobs/{job_id}/retry` | `useRetryDashboardJob` | `RetryJobEnvelope` |
| `GET /documents/{doc_id}/overview` | `useDocumentOverview` | `DocumentOverviewEnvelope` |
| `GET /documents/{doc_id}/export` | `useDocumentExport` | file blob / JSON |

### Event SSE Dashboard Stream

| Event | Trigger | UI Update |
|-------|---------|-----------|
| `job_created` | Upload baru | Prepend activity, refresh doc table |
| `job_started` | Worker mulai | Update event QUEUED → RUNNING |
| `progress_update` | Setiap stage | Update progress bar inline |
| `job_completed` | Pipeline selesai | RUNNING → DONE + invalidate stats |
| `job_failed` | Pipeline error | RUNNING → FAILED + tampilkan [Retry] |
| `job_retried` | Retry di-queue | FAILED → QUEUED + refresh |
| `document_uploaded` | Upload selesai | Prepend activity |

---

## Dashboard Data Flow

```mermaid
flowchart TB
    subgraph CLIENT["🖥️ Dashboard Page"]
        STATS["StatsCards\nuseQuery(['dashboard','stats'])"]
        TABLE["DocTable\nuseQuery(['dashboard','docs', filters])"]
        FEED["ActivityFeed\nuseQuery(['dashboard','activity'])"]
        SSE["useDashboardStream\n(SSE ReadableStream)"]
    end

    subgraph BFF["▲ Next.js BFF"]
        RH["Route Handler\n/api/bff/dashboard/*"]
        SSEP["SSE Proxy\n/api/bff/dashboard/stream"]
    end

    subgraph BACKEND["⚙️ Backend"]
        MV["Materialized Views\n(mv_system_stats, mv_document_summary)"]
        JOB["job + document tables"]
        REDIS["Redis Pub/Sub\ndashboard:events"]
    end

    STATS -->|"GET /dashboard/stats"| RH --> MV
    TABLE -->|"GET /dashboard/documents?..."| RH --> MV
    FEED -->|"GET /dashboard/activity"| RH --> JOB
    SSE -->|"GET /dashboard/stream"| SSEP --> REDIS

    SSE -->|invalidateQueries| STATS
    SSE -->|prepend/update| FEED
    SSE -->|update row| TABLE
```

---

## Data / Schema yang Terlibat

| Schema | Field kunci |
|--------|-------------|
| `DashboardStats` | `total_documents, done_count, failed_count, processing_count, failure_rate_pct, avg_confidence, buy_count, no_buy_count, last_refreshed` |
| `DashboardDocumentItem` | `document_id, filename, status, sector, decision, confidence, anomaly_count, high_severity_count, processing_seconds, created_at` |
| `PaginationMeta` | `page, page_size, total_items, total_pages` |
| `ActivityEvent` | `event_type, document_id, job_id, filename, timestamp, details` |
| `DocumentOverviewEnvelope.data` | `company, ipo, valuation, recommendation, top_anomalies, ownership_snapshot, processing` |
| `RetryJobEnvelope.data` | `job_id, document_id, status` |

---

## Integration Notes

- **Shared BFF:** endpoint `/dashboard/*` menggunakan BFF proxy yang sama dengan Phase 1; tidak perlu konfigurasi tambahan.
- **Shared `parseSSE`:** util dari Phase 2 dipakai ulang untuk dashboard stream; cukup beda key nama event.
- **QueryClient key convention:** `["dashboard", "stats"]`, `["dashboard", "docs", filtersHash]`, `["dashboard", "activity"]` — stream menulis ke key yang sama agar UI konsisten.
- **Materialized views:** data stats dan document list mungkin stale hingga 15 menit. Tampilkan `last_refreshed` dari response; jika > 15 menit, badge amber "Data mungkin belum terkini".
- **Overflow URL:** filter aktif bisa panjang; gunakan `URLSearchParams` dan hindari encode berlebih.
- **Export PDF:** backend mengembalikan JSON envelope; `data.content` berisi base64 atau URL signed. Implementasi client: decode → `Blob` → `URL.createObjectURL` → `<a download>`.

---

## Job State Machine (Dashboard View)

```mermaid
stateDiagram-v2
    [*] --> LOADING: Dashboard mount
    LOADING --> SKELETON: Fetch dimulai
    SKELETON --> STATS_OK: GET /dashboard/stats sukses
    SKELETON --> ACTIVITY_OK: GET /dashboard/activity sukses
    SKELETON --> DOCS_OK: GET /dashboard/documents sukses
    STATS_OK --> FULLY_LOADED: Semua widget selesai
    ACTIVITY_OK --> FULLY_LOADED
    DOCS_OK --> FULLY_LOADED
    SKELETON --> WIDGET_ERROR: Request gagal
    WIDGET_ERROR --> SKELETON: Retry widget
    FULLY_LOADED --> SSE_ACTIVE: GET /dashboard/stream connected
    SSE_ACTIVE --> UPDATING: Event masuk
    UPDATING --> SSE_ACTIVE: UI diperbarui
    SSE_ACTIVE --> SSE_RECONNECT: Koneksi putus
    SSE_RECONNECT --> SSE_ACTIVE: Reconnect sukses
    SSE_RECONNECT --> WIDGET_ERROR: Gagal > 5x → polling fallback
    FULLY_LOADED --> [*]: Navigasi away
```

---

## Validation / Manual Test Checklist

- [ ] Stats cards menampilkan data nyata dari `GET /dashboard/stats`.
- [ ] Klik card "Selesai" → tabel langsung filter `status=COMPLETED`.
- [ ] Filter multi-kriteria (status + sector + decision + date range) berfungsi bersamaan.
- [ ] Hapus badge filter individu → filter terkait dihapus, tabel diperbarui.
- [ ] Search "Maju" → hanya dokumen mengandung "Maju" tampil; debounce 300ms.
- [ ] Sortir kolom "Confidence" asc/desc + indikator panah berubah.
- [ ] Pagination: halaman 2 memuat data 21–40; state URL berubah ke `page=2`.
- [ ] URL dapat di-bookmark; buka URL → filter identik terbuka.
- [ ] Browser back/forward → filter restore tanpa full reload.
- [ ] Activity feed menampilkan 7 event types dengan warna & ikon benar.
- [ ] SSE: upload dokumen baru dari tab lain → dashboard update otomatis (tanpa refresh).
- [ ] SSE: job selesai → stats card "Selesai" increment, event muncul di feed.
- [ ] SSE putus → reconnect otomatis; fallback polling aktif bila gagal > 5x.
- [ ] Klik [Retry] job gagal → konfirmasi dialog muncul; setelah konfirmasi event berubah FAILED → QUEUED.
- [ ] Overview sheet terbuka dengan data ringkasan dokumen; tombol "Analisis Lengkap" mengarah ke Phase 3.
- [ ] Export JSON: file terdownload dengan nama dokumen.
- [ ] Export sebelum COMPLETED → toast "Analisis belum selesai" (409).
- [ ] Skeleton loading muncul saat initial load; tidak ada layout shift saat data masuk.
- [ ] Empty state "Belum ada dokumen" tampil dengan tombol Upload.
- [ ] Widget error individual: retry granular berfungsi tanpa refresh halaman.
- [ ] Tidak ada koneksi SSE menggantung saat navigasi ke halaman lain (cek Network tab).
- [ ] `aria-live` pada stats counter dan activity feed (cek screen reader).
