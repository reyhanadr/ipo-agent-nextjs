# Phase 2 — Extraction Jobs & Real-time Progress — IPO Agent Frontend

## Overview

Phase 2 mengimplementasikan monitoring **Document Extraction Jobs**: konsumsi SSE `GET /jobs/{id}/stream` untuk progress real-time, **fallback polling** otomatis, state machine job lengkap (QUEUED → … → DONE/FAILED), serta **retry** untuk job/dokumen yang gagal. Fase ini menjadi *gate*: dashboard entity (Phase 3) hanya terbuka saat job mencapai status terminal `COMPLETED`.

> **Penting:** SSE diproxy lewat BFF (Phase 1) dan dikonsumsi dengan **fetch + ReadableStream**, bukan `EventSource` native (auth Bearer + abort granular). Lihat Decision Point #2 di `system-requirements.md`.

---

## Goal & Scope

| In Scope | Out of Scope |
|----------|--------------|
| `useJobStream` (SSE via fetch ReadableStream) | Menampilkan isi entity (Phase 3) |
| Parser SSE (`data: {...}` per baris) | Mengubah perilaku worker backend |
| Fallback polling `GET /jobs/{id}` | — |
| State machine job + UI progress (stage, %) | — |
| Retry: `POST /jobs/{id}/retry`, `POST /documents/{id}/retry` | — |
| Reconnect/backoff + cleanup on unmount | — |

---

## Sub-Phases & Deliverables

### 2.1 SSE Parser & Transport

- `lib/utils/parseSSE.ts`: baca `ReadableStream`, decode UTF-8, split per baris, ambil payload setelah `data:`, `JSON.parse`.
- Tangani partial chunk (buffer baris belum lengkap) dan komentar/heartbeat (`:`).

```typescript
// Bentuk event dari backend (lihat openapi: /jobs/{id}/stream)
interface JobStreamEvent {
  job_id: string;
  status: "QUEUED" | "RUNNING" | "COMPLETED" | "FAILED";
  progress: number;          // 0..100
  stage?: string | null;     // PARSE | EXTRACT_PROFILE | EXTRACT_IPO | COMPLETED
  error?: { code: string; message: string; details?: unknown } | null;
}
```

**Deliverable:** unit test parser dengan chunk terpotong & multi-event.

### 2.2 `useJobStream` Hook

- Buka `fetch("/api/bff/jobs/{id}/stream", { signal })`, baca `body.getReader()`.
- Update progress ke state lokal + cache TanStack (`queryClient.setQueryData(["job", id])`).
- Tutup stream pada status terminal (`COMPLETED`/`FAILED`).
- `AbortController` di-cleanup saat unmount.
- Reconnect dengan exponential backoff (mis. 1s, 2s, 4s, maks 3x) saat stream putus sebelum terminal.

**Deliverable:** progress mengalir real-time tanpa refresh.

### 2.3 Polling Fallback

- `useJob` (TanStack `useQuery`) ke `GET /jobs/{id}` dengan `refetchInterval: 2000` saat status non-terminal.
- Aktifkan polling **otomatis** bila `useJobStream` gagal melebihi batas reconnect, atau bila browser tidak mendukung stream.
- Matikan polling saat terminal.

**Deliverable:** mematikan SSE (simulasi) → UI tetap update via polling.

### 2.4 Progress UI

- `JobProgressPanel`: progress bar (`secondary`), label stage ramah pengguna, persentase mono.
- Mapping stage → label Indonesia:

| status/stage | Label UI | progress acuan |
|--------------|----------|----------------|
| `QUEUED` | "Menunggu antrian…" | 0 |
| `RUNNING` + `PARSE` | "Parsing dokumen…" | 10–30 |
| `EXTRACTING` (derived) | "Ekstraksi data (4 agen)…" | 40–50 |
| `VALIDATING` (derived) | "Validasi grounding…" | 70 |
| `SYNTHESIZING` (derived) | "Menyusun rekomendasi…" | 80–85 |
| `COMPLETED` | "Selesai ✅" | 100 |
| `FAILED` | "Gagal" + detail error | last |

- Animasi transisi stage dengan Motion; shimmer (Magic UI) saat menunggu.
- `aria-live="polite"` pada teks status untuk a11y.

**Deliverable:** panel progress lengkap dengan animasi & state error.

### 2.5 Retry & Error Recovery

- `RetryButton` muncul saat `FAILED`.
- `useRetryJob` → `POST /jobs/{id}/retry`; `useRetryDocument` → `POST /documents/{id}/retry`.
- Setelah retry sukses, reset state ke `QUEUED` dan buka kembali stream.
- Sonner toast untuk hasil retry.

**Deliverable:** job gagal dapat di-retry dan progress dilanjutkan.

---

## API Endpoints (Phase 2)

| Method · Path | Hook | Catatan |
|---------------|------|---------|
| `GET /jobs/{id}/stream` | `useJobStream` | SSE; event `{job_id,status,progress,error}`; stream menutup saat terminal |
| `GET /jobs/{id}` | `useJob` | polling fallback; envelope `Job` |
| `POST /jobs/{id}/retry` | `useRetryJob` | retry job gagal |
| `POST /documents/{id}/retry` | `useRetryDocument` | retry pipeline dokumen |

### Contoh Event SSE

```text
data: {"job_id":"660e...","status":"RUNNING","progress":30,"stage":"PARSE","error":null}

data: {"job_id":"660e...","status":"RUNNING","progress":50,"stage":"EXTRACT_PROFILE","error":null}

data: {"job_id":"660e...","status":"COMPLETED","progress":100,"stage":"COMPLETED","error":null}
```

---

## Job State Machine (Dashboard View)

```mermaid
stateDiagram-v2
    [*] --> QUEUED: Job dibuat (Phase 1)
    QUEUED --> RUNNING: Worker mulai
    RUNNING --> PARSING: parse_document
    PARSING --> EXTRACTING: 4 agen paralel
    EXTRACTING --> VALIDATING: Grounding check
    VALIDATING --> RETRYING: Field ungrounded
    RETRYING --> EXTRACTING: Agent re-run (≤2×)
    RETRYING --> FAILED: Retry > max
    VALIDATING --> SYNTHESIZING: Semua grounded
    SYNTHESIZING --> COMPLETED: Persist selesai
    COMPLETED --> [*]: Buka dashboard (Phase 3)
    QUEUED --> FAILED: Error sistem
    RUNNING --> FAILED: Error parsing/LLM
    FAILED --> QUEUED: User retry
```

> **Catatan:** Status detail (`PARSING/EXTRACTING/VALIDATING/SYNTHESIZING`) adalah **derivasi UI** dari kombinasi `status + progress + stage`. Kontrak backend hanya menjamin `status ∈ {QUEUED,RUNNING,COMPLETED,FAILED}` + `stage` + `progress`. Helper `deriveUiStage(event)` memetakan ini secara terpusat.

---

## SSE Consumption Flow

```mermaid
sequenceDiagram
    participant Hook as useJobStream
    participant BFF as Next.js BFF
    participant API as Backend /jobs/{id}/stream

    Hook->>BFF: fetch /api/bff/jobs/{id}/stream (ReadableStream)
    BFF->>API: GET + Authorization: Bearer
    loop sampai terminal
        API-->>BFF: data: {progress, status, stage}
        BFF-->>Hook: pass-through chunk
        Hook->>Hook: parseSSE → setQueryData(["job", id])
    end
    API-->>BFF: status COMPLETED/FAILED → close
    BFF-->>Hook: stream end
    Hook->>Hook: stop + (gating) enable Phase 3
    Note over Hook: Jika stream error sebelum terminal →<br/>backoff reconnect, lalu polling fallback
```

---

## Data / Schema yang Terlibat

| Schema | Field kunci |
|--------|-------------|
| `Job` | `id, document_id, status, progress, stage?, error?, created_at, updated_at` |
| `JobStreamEvent` | `job_id, status, progress, stage?, error?` |
| `JobRetryResponse` / `DocumentRetryResponse` | konfirmasi + job/doc id |

---

## Integration Notes

- **Streaming via BFF:** Route Handler harus mengembalikan `ReadableStream` tanpa buffering; set `Cache-Control: no-store` dan jangan kompres.
- **Cleanup:** selalu `abort()` pada unmount/route change agar tidak ada koneksi menggantung.
- **Single source of truth:** stream & polling sama-sama menulis ke `queryClient` key `["job", id]` agar UI konsisten.
- **Gating Phase 3:** expose `isDone = status === "COMPLETED"`; tombol/tab entity disabled sampai `isDone`.
- **Backoff:** batasi reconnect agar tidak memboroskan koneksi; setelah batas → polling.

---

## Validation / Manual Test Checklist

- [ ] Upload (Phase 1) → progress mengalir 0→100 via SSE tanpa refresh.
- [ ] Label stage berganti sesuai progress (Parsing → Ekstraksi → Validasi → Sintesis → Selesai).
- [ ] Tutup koneksi backend di tengah → reconnect lalu polling fallback aktif.
- [ ] Job `FAILED` → pesan error backend tampil + tombol Retry.
- [ ] Retry job → stream terbuka kembali, progress lanjut.
- [ ] Pindah route saat streaming → koneksi ter-abort (cek Network tab, tak ada koneksi menggantung).
- [ ] `aria-live` membacakan perubahan status (uji screen reader/inspeksi).
- [ ] Tab/dashboard entity tetap terkunci sampai `COMPLETED`.
