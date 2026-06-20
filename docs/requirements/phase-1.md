# Phase 1 — Foundation & Document Upload — IPO Agent Frontend

## Overview

Phase 1 membangun fondasi proyek dan fitur **Document Upload** end-to-end: scaffolding Next.js 16, design system, API client + BFF proxy, lalu upload PDF prospektus dengan validasi, idempotensi, dan transisi state awal. Setelah fase ini, user dapat mengunggah PDF dan menerima `document_id` + `job_id` untuk dilacak di Phase 2.

> **Penting:** Komponen & util bersama yang dibuat di sini (API client, design token, `StatusBadge`, `formatIDR`, `parseSSE`) menjadi tulang punggung seluruh fase berikutnya. Lihat `system-requirements.md` untuk konteks arsitektur.

---

## Goal & Scope

| In Scope | Out of Scope |
|----------|--------------|
| Scaffolding Bun + Next.js 16 + TS5 + Tailwind v4 | Monitoring progress (Phase 2) |
| Design token & font (Plus Jakarta Sans / Inter / IBM Plex Mono) | Entity display (Phase 3) |
| API client `fetchEnvelope` + `ApiError` + Zod schemas | RAG chat (Phase 4) |
| BFF Route Handler (inject Bearer, proxy REST + SSE) | — |
| Provider TanStack Query + Sonner Toaster | — |
| Upload dropzone + RHF/Zod validasi + idempotensi | — |

---

## Sub-Phases & Deliverables

### 1.1 Project Scaffolding

- Inisialisasi dengan Bun: `bun create next-app` (App Router, TS, ESLint).
- Pasang dependensi: Tailwind v4, ShadCN UI, Magic UI, Motion, TanStack Query v5, Zustand, RHF, Zod, Recharts, react-markdown, remark-gfm, Sonner, lucide-react.
- Konfigurasi ESLint dengan aturan import boundary (UI tidak boleh import `lib/api/client` langsung — hanya lewat hooks).

**Deliverable:** repo berjalan (`bun dev`), halaman kosong ter-render.

### 1.2 Design System & Fonts

- Definisikan token di `globals.css` memakai Tailwind v4 `@theme`:

```css
@theme {
  --color-primary: #0F172A;
  --color-secondary: #0EA5E9;
  --color-accent: #10B981;
  --color-warning: #F59E0B;
  --color-danger: #EF4444;
  --font-heading: "Plus Jakarta Sans", sans-serif;
  --font-body: "Inter", sans-serif;
  --font-mono: "IBM Plex Mono", monospace;
}
```

- Muat font via `next/font` (Plus Jakarta Sans, Inter, IBM Plex Mono) di `app/layout.tsx`.
- Komponen bersama: `StatusBadge`, `ConfidenceMeter`, `SourcePageChip`, `EmptyEntity`.
- Util `formatIDR(value)` dan `formatNumber(value)` dengan locale `id-ID`.

**Deliverable:** style guide hidup (storybook-lite page) menampilkan token & komponen bersama.

### 1.3 API Client & Envelope

- `lib/api/client.ts`: `fetchEnvelope<T>(path, init)` yang unwrap `data`, melempar `ApiError` saat `status === "error"`.
- `lib/api/schemas.ts`: Zod schemas selaras OpenAPI (`Meta`, `Document`, `Job`, `DocumentUploadResponse`, ...). Pakai `z.infer` untuk tipe.

```typescript
export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public details: Record<string, unknown>,
    public httpStatus: number,
  ) { super(message); }
}
```

**Deliverable:** unit test `fetchEnvelope` (sukses unwrap + error throw).

### 1.4 BFF Proxy (Route Handler)

- `app/api/bff/[...path]/route.ts`: teruskan `GET/POST` ke `${IPO_API_BASE}/api/v1/...`, suntik `Authorization: Bearer ${process.env.IPO_API_KEY}`.
- Untuk path `*/stream`: kembalikan `ReadableStream` pass-through dengan header `text/event-stream`, `cache: no-store`.
- Validasi env saat boot (`IPO_API_BASE`, `IPO_API_KEY`).

> **Penting:** `IPO_API_KEY` **hanya** di server. Client memanggil same-origin `/api/bff/...`, tidak pernah menyentuh key.

**Deliverable:** request `GET /api/bff/health` mengembalikan status DB backend.

### 1.5 Document Upload Feature

- `DropzoneCard`: drag-drop / browse; preview nama + ukuran.
- Validasi RHF + Zod:

```typescript
const uploadSchema = z.object({
  file: z.instanceof(File)
    .refine((f) => f.type === "application/pdf", "File harus PDF")
    .refine((f) => f.size <= 50 * 1024 * 1024, "Maksimal 50 MB"),
});
```

- `useUploadDocument` (TanStack `useMutation`) → `POST /documents` (multipart).
- Tangani **idempotensi**: respons 202 dapat berisi dokumen existing (`message` mengindikasikan duplikat) → arahkan langsung ke halaman dokumen.
- State machine upload (Zustand): `IDLE → VALIDATING → UPLOADING → QUEUED | VALIDATION_ERROR | UPLOAD_ERROR`.
- Sonner toast untuk sukses/gagal.

**Deliverable:** upload PDF nyata → dapat `document_id` + `job_id`, redirect ke `/documents/{id}` (placeholder Phase 2/3).

---

## API Endpoints (Phase 1)

| Method · Path | Dipakai oleh | Catatan |
|---------------|--------------|---------|
| `GET /health` | Smoke test BFF | `{ database: "connected" }` |
| `POST /documents` | `useUploadDocument` | multipart `file`; 202 + `{document_id, job_id, status, message}` |
| `GET /documents/{id}` | `useDocument` | metadata + `status` (QUEUED/PARSING/PROCESSING/COMPLETED/FAILED) |

### Contoh Respons Upload (202)

```json
{
  "status": "success",
  "data": {
    "document_id": "550e8400-e29b-41d4-a716-446655440000",
    "job_id": "660e8400-e29b-41d4-a716-446655440001",
    "status": "QUEUED",
    "message": "File uploaded successfully. Ingestion pipeline started."
  },
  "meta": { "timestamp": "2026-06-16T10:30:00Z", "version": "1.0" }
}
```

---

## State Machine (Upload — Frontend)

```mermaid
stateDiagram-v2
    [*] --> IDLE: Buka halaman upload
    IDLE --> VALIDATING: Pilih file
    VALIDATING --> VALIDATION_ERROR: Bukan PDF / > 50 MB
    VALIDATION_ERROR --> IDLE: Ganti file
    VALIDATING --> UPLOADING: Validasi lulus
    UPLOADING --> QUEUED: 202 (dokumen baru)
    UPLOADING --> QUEUED: 202 (idempotent / existing)
    UPLOADING --> UPLOAD_ERROR: Network / 401 / 5xx
    UPLOAD_ERROR --> IDLE: Retry
    QUEUED --> [*]: Redirect ke /documents/{id}
```

---

## Data / Schema yang Terlibat

| Schema (Zod, OpenAPI-aligned) | Field kunci |
|-------------------------------|-------------|
| `Document` | `id, filename, mime_type, status, page_count?, file_hash?, created_at, updated_at` |
| `DocumentUploadResponse.data` | `document_id, job_id, status, message` |
| `SuccessEnvelope<T>` / `ErrorEnvelope` | `status, data, meta` (+ `error` untuk error) |

---

## Integration Notes

- **Auth:** semua call lewat BFF; client tidak pernah memegang key.
- **Multipart:** kirim `FormData` ke BFF; BFF meneruskan body apa adanya (jangan set `Content-Type` manual agar boundary benar).
- **Idempotensi:** jangan asumsikan dokumen selalu baru; baca `status`/`message` untuk routing.
- **Error mapping:** `UnauthenticatedError` → pesan konfigurasi; `ValidationError` (413/415 dari backend) → tampilkan pesan ramah.

---

## Validation / Manual Test Checklist

- [ ] `bun dev` jalan; font & token tampil benar (cek 3 font, 3 warna inti).
- [ ] `GET /api/bff/health` → `database: connected`.
- [ ] Upload non-PDF ditolak client (pesan "File harus PDF").
- [ ] Upload > 50 MB ditolak client.
- [ ] Upload PDF valid → 202 + redirect membawa `document_id`.
- [ ] Upload file sama dua kali → ditangani idempoten (tidak ada error/duplikat di UI).
- [ ] Matikan backend → upload memunculkan `UPLOAD_ERROR` + toast + tombol retry.
- [ ] DevTools Network: tidak ada Bearer key terlihat di request client.
- [ ] ESLint lulus tanpa pelanggaran import boundary.
