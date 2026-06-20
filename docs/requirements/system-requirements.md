# Frontend Application — System Requirements & Architecture — IPO Agent

## Overview

Dokumen ini mendefinisikan arsitektur dan rencana implementasi **Frontend Application** untuk **IPO Agent — Multi-Agent AI Engine for IPO Prospectus Analysis**. Frontend dibangun sepenuhnya di atas kontrak backend yang sudah tersedia (`openapi.yaml`, prefix `/api/v1`, Bearer auth, envelope respons standar) dan mengimplementasikan tiga domain fungsional: **Document Upload**, **Document Extraction Jobs** (monitoring + entity display), dan **Ask Document (RAG)**.

Sumber kebenaran kontrak API adalah `openapi.yaml`. Bila user-flow doc dan OpenAPI berbeda, **OpenAPI yang dipakai** (lihat bagian Decision Points & Gaps).

> **Penting:** Backend bersifat *API-first* dan stateless terhadap UI. Seluruh state UI (progress, riwayat chat, tab aktif) dikelola di frontend. Frontend tidak melakukan kalkulasi finansial — semua angka valuasi (PER, PBV, DER, market_cap) berasal dari backend.

---

## Scope & Non-Goals

| Area | In Scope | Non-Goal |
|------|----------|----------|
| Upload | Drag-drop PDF, validasi client, idempotensi, monitoring | Multi-file batch upload, resume upload |
| Jobs | SSE progress real-time, polling fallback, retry | Mengubah pipeline backend |
| Entities | 11 entity display + visualisasi Recharts | Editing hasil ekstraksi (kecuali HITL review) |
| RAG | Chat per dokumen, citations, riwayat client-side, streaming UX | Cross-document search, persistensi chat server-side |
| Auth | Bearer token via BFF proxy (server-side) | User management / login multi-user |

---

## Tech Stack Recommendation

| Layer | Teknologi | Rasionalisasi |
|-------|-----------|---------------|
| **Framework** | Next.js 16 (App Router) | RSC + Route Handlers memungkinkan pola **BFF proxy** untuk menyembunyikan `API_SECRET_KEY` di server, sekaligus mem-proxy SSE same-origin. |
| **Bahasa** | TypeScript 5 | Type-safety penuh terhadap schema OpenAPI; mengurangi drift kontrak. |
| **Runtime/PM** | Bun | Install & dev server cepat; native TS; test runner ringan. |
| **Styling** | Tailwind CSS v4 | Engine baru berbasis CSS-first config (`@theme`), cocok untuk design token FinTech. |
| **Komponen** | ShadCN UI | Komponen headless yang dapat diubah penuh; selaras dengan Tailwind & Radix a11y. |
| **Efek/Animasi** | Magic UI + Motion (Framer Motion) | Magic UI untuk komponen "wow" (shimmer, number ticker); Motion untuk transisi stage & masuk-keluar elemen. |
| **Server State** | TanStack Query v5 | Caching, retry, `staleTime`, dan **polling fallback** untuk job; idempotent terhadap envelope. |
| **Client State** | Zustand | State ringan non-server: upload draft, tab aktif, **riwayat chat per dokumen** (dengan `persist`). |
| **Form & Validasi** | React Hook Form + Zod | Validasi file (tipe/ukuran) dan input pertanyaan RAG; schema Zod = single source of truth. |
| **Chart** | Recharts | Visualisasi finansial multi-periode, valuasi, kepemilikan PRE/POST, dilusi. |
| **Markdown** | React Markdown + remark-gfm | Render jawaban RAG (tabel, list, GFM) dengan aman. |
| **Notifikasi** | Sonner | Toast untuk sukses/error upload, retry, dan event stream. |
| **Ikon** | Lucide React | Ikon konsisten untuk tab entity & status. |
| **Streaming** | Fetch API + ReadableStream | Konsumsi SSE `/jobs/{id}/stream` (true streaming) dan adapter streaming RAG. |
| **Lint** | ESLint | Konsistensi kode + aturan import boundary antar layer. |

### Mengapa BFF Proxy (Next.js Route Handlers)?

`EventSource` native **tidak bisa** mengirim header `Authorization`. Dua opsi:

| Aspek | Direct ke backend (fetch + ReadableStream) | BFF Proxy (Route Handler) — **dipilih** |
|-------|--------------------------------------------|------------------------------------------|
| API key | Terekspos di client | Tersembunyi di server |
| CORS | Perlu konfigurasi backend | Same-origin, tanpa CORS |
| SSE | Bisa via fetch stream | Route handler stream → client EventSource/fetch |
| Kompleksitas | Rendah | Sedang (lapisan tambahan) |

**Keputusan:** semua request melewati Route Handler `app/api/bff/[...path]/route.ts`; key disuntik server-side dari `process.env.IPO_API_KEY`. Streaming endpoint diproxy dengan `ReadableStream` pass-through.

---

## Design System — Modern FinTech & AI Analytics

### Design Tokens (Tailwind v4 `@theme`)

| Token | Nilai | Penggunaan |
|-------|-------|------------|
| `--color-primary` | `#0F172A` | Background gelap, header, teks utama |
| `--color-secondary` | `#0EA5E9` | Aksi primer, link, highlight data |
| `--color-accent` | `#10B981` | Status positif, decision SUBSCRIBE, sukses |
| `--font-heading` | Plus Jakarta Sans | Judul, heading section |
| `--font-body` | Inter | Body, label, deskripsi |
| `--font-mono` | IBM Plex Mono | Angka, metrik valuasi, page reference |

### Semantic Status Mapping

| Konsep | Warna | Catatan |
|--------|-------|---------|
| `SUBSCRIBE` / sukses / `DONE` | `accent` (#10B981) | — |
| `CAUTIOUS` / warning / `RUNNING` | amber (`#F59E0B`) | Token tambahan |
| `AVOID` / error / `FAILED` | red (`#EF4444`) | Token tambahan |
| Info / `QUEUED` / link | `secondary` (#0EA5E9) | — |

> **Catatan:** Angka finansial **selalu** dirender dengan `--font-mono` + format lokal `id-ID` (mis. `Rp 2.500.000.000.000`) via util `formatIDR()`.

---

## Architecture — Layered Frontend

```mermaid
flowchart TB
    subgraph CLIENT["🖥️ Client (Browser)"]
        UI["UI Layer<br/>ShadCN + Magic UI + Motion"]
        STATE["State Layer<br/>TanStack Query (server) · Zustand (client)"]
        HOOKS["Domain Hooks<br/>useUpload · useJobStream · useEntities · useAsk"]
    end

    subgraph NEXT["▲ Next.js Server"]
        RH["BFF Route Handlers<br/>app/api/bff/[...path]"]
        SSEP["SSE Proxy (ReadableStream)"]
    end

    subgraph BACKEND["⚙️ IPO Agent Backend (/api/v1)"]
        REST["REST Endpoints"]
        STREAM["GET /jobs/{id}/stream (SSE)"]
    end

    UI --> HOOKS --> STATE
    STATE -->|fetch JSON| RH --> REST
    HOOKS -->|fetch + ReadableStream| SSEP --> STREAM
    REST -->|envelope JSON| RH --> STATE --> UI
    STREAM -->|text/event-stream| SSEP --> HOOKS --> UI
```

### Layer Responsibilities

| Layer | Tanggung Jawab | Tidak Boleh |
|-------|----------------|-------------|
| **UI** | Render, animasi, interaksi | Memanggil `fetch` langsung |
| **Domain Hooks** | Bungkus query/mutation/stream per fitur | Menyimpan API key |
| **State** | Cache server (TanStack), state UI (Zustand) | Logika presentasi |
| **API Client** | `fetchEnvelope<T>()`, error mapping, tipe | Tahu soal komponen |
| **BFF Route Handler** | Inject Bearer, proxy REST + SSE | Logika bisnis |

---

## Data Flow — Envelope Contract

Semua respons 2xx mengikuti envelope:

```typescript
// Kontrak inti yang dipakai seluruh API client
interface SuccessEnvelope<T> {
  status: "success";
  data: T;
  meta: { timestamp: string; version: string };
}
interface ErrorEnvelope {
  status: "error";
  data: null;
  error: { code: string; message: string; details: Record<string, unknown> };
  meta: { timestamp: string; version: string };
}
```

`fetchEnvelope<T>()` meng-unwrap `data`, dan melempar `ApiError(code, message, details, httpStatus)` pada `status === "error"` — sehingga UI cukup menangani `error.code` (mis. `NotFoundError`, `UnauthenticatedError`).

---

## API Surface Mapping (Frontend ↔ Backend)

| Domain | Method · Path | Hook | Fase |
|--------|---------------|------|------|
| Upload | `POST /documents` | `useUploadDocument` | 1 |
| Upload | `GET /documents/{id}` | `useDocument` | 1 |
| Jobs | `GET /jobs/{id}` | `useJob` (polling) | 2 |
| Jobs | `GET /jobs/{id}/stream` | `useJobStream` (SSE) | 2 |
| Jobs | `POST /jobs/{id}/retry`, `POST /documents/{id}/retry` | `useRetry` | 2 |
| Entity | `GET /documents/{id}/result` | `useExtractionResult` | 3 |
| Entity | `GET /documents/{id}/financials` | `useFinancials` | 3 |
| Entity | `GET /documents/{id}/valuation` | `useValuation` | 3 |
| Entity | `GET /documents/{id}/ownership` | `useOwnership` | 3 |
| Entity | `GET /documents/{id}/affiliates` | `useAffiliates` | 3 |
| Entity | `GET /documents/{id}/evidence` | `useEvidence` | 3 |
| Entity | `GET /documents/{id}/recommendation` | `useRecommendation` | 3 |
| Entity | `GET /documents/{id}/scenarios` | `useScenarios` | 3 |
| Entity | `GET /documents/{id}/anomalies` | `useAnomalies` | 3 |
| Entity | `GET /documents/{id}/report` | `useFullReport` | 3 |
| HITL | `POST /documents/{id}/review` | `useSubmitReview` | 3 |
| RAG | `POST /documents/{id}/ask` | `useAskDocument` | 4 |

---

## Build Phases Summary

| Fase | Judul | Fokus | Output Utama |
|------|-------|-------|--------------|
| **Phase 1** | Foundation & Document Upload | Scaffolding, design system, API client, BFF, upload + validasi | Upload PDF end-to-end, idempotensi |
| **Phase 2** | Extraction Jobs & Real-time Progress | SSE streaming, polling fallback, state machine job, retry | Progress real-time + recovery |
| **Phase 3** | Entity Display & Analysis Dashboard | 11 entity, Recharts, recommendation, evidence, HITL | Dashboard analisis lengkap |
| **Phase 4** | Ask Document (RAG) & Polish | Chat, streaming UX, citations, riwayat client-side, animasi | Q&A RAG + finishing |

### Priority Order & Dependency Notes

```mermaid
flowchart LR
    P1["Phase 1<br/>Foundation + Upload"] --> P2["Phase 2<br/>Jobs + SSE"]
    P2 --> P3["Phase 3<br/>Entity Dashboard"]
    P1 --> P4["Phase 4<br/>RAG Chat"]
    P3 -.entity context.-> P4
```

- **Phase 1 wajib lebih dulu**: menyediakan API client, design token, BFF, dan `documentId`/`jobId` yang dipakai semua fase.
- **Phase 2 sebelum Phase 3**: dashboard entity hanya boleh tampil saat job `DONE`; gating berasal dari stream/polling Phase 2.
- **Phase 4 bergantung Phase 1** (API client) tetapi **tidak** pada Phase 3; RAG hanya butuh dokumen yang sudah `COMPLETED` (doc_chunk tersedia). Dapat dikerjakan paralel setelah Phase 1.
- **Komponen bersama** (StatusBadge, ConfidenceMeter, SourcePageChip, `formatIDR`) dibuat di Phase 1 agar tidak duplikasi.

---

## Decision Points, Branching Logic & Known Gaps

Bagian ini mendokumentasikan keputusan integrasi yang bergantung pada kontrak nyata backend.

### 1. RAG: Streaming vs Single-Response

`POST /documents/{id}/ask` di OpenAPI mengembalikan **satu JSON** (`{answer, citations}`), **bukan** `text/event-stream`. Namun requirement UX meminta "streaming response".

| Opsi | Deskripsi | Status |
|------|-----------|--------|
| A. Simulated streaming | Render `answer` dengan efek typewriter setelah JSON diterima | **Default (dipakai sekarang)** |
| B. True token streaming | fetch + ReadableStream bila backend menambah varian SSE/stream | Adapter disiapkan, aktif bila tersedia |

**Keputusan:** Definisikan interface `AskTransport` dengan dua implementasi (`jsonTypewriter`, `sseStream`). UI mengonsumsi `AsyncIterable<string>` sehingga komponen chat tidak berubah saat backend di-upgrade.

### 2. SSE Job: Fetch ReadableStream vs EventSource

Karena auth Bearer dan kebutuhan menyembunyikan key → SSE diproxy lewat BFF, lalu dikonsumsi dengan **fetch + ReadableStream** (parsing `data:` per baris). EventSource native dihindari karena tak mendukung header & abort granular.

### 3. Recommendation Decision Enum

OpenAPI: `SUBSCRIBE | CAUTIOUS | AVOID`. User-flow doc menyebut "BUY" — **diabaikan**, gunakan enum OpenAPI. Mapping warna: SUBSCRIBE→accent, CAUTIOUS→amber, AVOID→red.

### 4. Citation Shape

OpenAPI `Citation = { source, page, content_snippet }`. User-flow menyebut `{ page, excerpt, distance }`. **Gunakan schema OpenAPI**; field tambahan (`distance`) ditoleransi via `.passthrough()` di Zod tetapi tidak diandalkan UI.

### 5. Riwayat Percakapan RAG

Tidak ada endpoint backend untuk menyimpan/mengambil riwayat chat. **Keputusan:** riwayat disimpan **client-side** di Zustand store ber-`persist` (key = `documentId`). Tidak sinkron lintas device — didokumentasikan ke user sebagai batasan.

### 6. "Lihat Halaman Penuh" pada Referensi

User-flow merujuk `GET /documents/{id}/pages/{n}` — **tidak ada** di OpenAPI. **Keputusan:** fitur "buka halaman penuh" ditunda; UI menampilkan `content_snippet` + nomor halaman dari `source_pages`/`citations`. Komponen `SourcePageChip` dibuat extensible untuk endpoint masa depan.

### 7. Polling vs SSE untuk Job

SSE adalah jalur utama. Bila stream gagal/terputus (`onerror`, network), **fallback otomatis** ke polling `GET /jobs/{id}` via TanStack Query `refetchInterval` (mis. 2000ms) hingga status terminal (`COMPLETED`/`FAILED`).

---

## Cross-Cutting Concerns

| Concern | Pendekatan |
|---------|------------|
| **Error handling** | `ApiError` + boundary per route; Sonner toast untuk error transient; retry button untuk job. |
| **Loading states** | Skeleton (ShadCN) per tab; shimmer (Magic UI) saat streaming progress. |
| **Empty states** | Setiap entity nullable → komponen `EmptyEntity` dengan pesan + ikon. |
| **Accessibility** | Radix-based ShadCN; `aria-live` untuk progress & jawaban RAG; focus management chat. |
| **i18n** | Konten Bahasa Indonesia; angka `id-ID`; label status ramah pengguna. |
| **Type safety** | Schema Zod diturunkan dari OpenAPI; `z.infer` jadi tipe runtime + compile-time. |
| **Performance** | RSC untuk shell, client component untuk interaktif; `staleTime` panjang untuk entity yang sudah `DONE`. |

---

## Project Structure (Target)

```
ipo-agent-frontend/
├── app/
│   ├── (dashboard)/
│   │   ├── page.tsx                 # Daftar dokumen + upload
│   │   └── documents/[id]/
│   │       ├── page.tsx             # Dashboard entity (tabs)
│   │       └── ask/page.tsx         # Chat RAG per dokumen
│   ├── api/bff/[...path]/route.ts   # BFF proxy (REST + SSE)
│   └── layout.tsx                   # Font + Providers
├── components/
│   ├── ui/                          # ShadCN
│   ├── upload/ jobs/ entities/ chat/  # Per domain
│   └── shared/                      # StatusBadge, ConfidenceMeter, dll.
├── lib/
│   ├── api/client.ts                # fetchEnvelope, ApiError
│   ├── api/schemas.ts               # Zod schemas (OpenAPI-aligned)
│   ├── hooks/                       # useUpload, useJobStream, ...
│   ├── stores/                      # Zustand
│   └── utils/                       # formatIDR, parseSSE
├── styles/globals.css               # @theme tokens
└── eslint.config.mjs
```

---

## Quality Criteria (Definition of Done — keseluruhan)

- [ ] Semua 19 endpoint relevan terpetakan ke hook & dipakai UI.
- [ ] Envelope sukses/error ditangani konsisten via satu API client.
- [ ] SSE job streaming berjalan + fallback polling teruji.
- [ ] 11 entity tampil dengan empty/loading/error state.
- [ ] RAG chat: citations + riwayat client-side + streaming UX.
- [ ] Design token (warna + 3 font) diterapkan; angka pakai mono + `id-ID`.
- [ ] API key tidak pernah terekspos ke client (BFF terverifikasi).
- [ ] Decision points & gaps terdokumentasi dan diimplementasikan sesuai keputusan.

> Detail per fase ada di `phase-1.md`, `phase-2.md`, `phase-3.md`, dan `phase-4.md`.
