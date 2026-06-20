# Phase 4 — Ask Document (RAG) & Polish — IPO Agent Frontend

## Overview

Phase 4 menghadirkan antarmuka **Ask Document (RAG)**: chat/Q&A natural-language terhadap satu dokumen yang sudah diproses, dengan **streaming UX**, render Markdown, tampilan **source reference + halaman dokumen** (citations), dan **riwayat percakapan per dokumen** (client-side). Fase ini ditutup dengan polish menyeluruh: animasi, empty/error states, dan aksesibilitas.

> **Penting:** `POST /documents/{id}/ask` mengembalikan **satu JSON** (`{answer, citations}`), bukan SSE. "Streaming response" diimplementasikan via adapter (typewriter sekarang; true streaming bila backend menambah varian). Lihat Decision Point #1 di `system-requirements.md`.

---

## Goal & Scope

| In Scope | Out of Scope |
|----------|--------------|
| Chat panel per dokumen | Cross-document Q&A |
| Streaming UX (adapter typewriter/SSE) | Persistensi chat server-side |
| Citations: `source`, `page`, `content_snippet` | Endpoint halaman penuh (gap, ditunda) |
| Riwayat percakapan per dokumen (Zustand persist) | Edit/delete pesan lintas device |
| Render jawaban: React Markdown + remark-gfm | — |
| Polish: animasi, a11y, empty/error | — |

---

## Sub-Phases & Deliverables

### 4.1 Ask Transport Adapter

- Interface streaming-agnostik agar UI tidak berubah saat backend di-upgrade:

```typescript
interface AskResult {
  answer: string;
  citations: Citation[];
}
interface Citation {
  source: string;            // "Chunk 1 (Halaman 52)"
  page: number | null;
  content_snippet: string;   // 200 char pertama
}
// UI mengonsumsi token bertahap:
type AskTransport = (docId: string, question: string)
  => AsyncIterable<string> & { final: Promise<AskResult> };
```

- Implementasi A (`jsonTypewriter`, **default**): `POST /documents/{id}/ask` → terima JSON penuh → emit `answer` per kata/karakter dengan delay kecil; `citations` di-set saat selesai.
- Implementasi B (`sseStream`): aktif bila backend menyediakan stream; konsumsi via fetch + ReadableStream (reuse `parseSSE`).

**Deliverable:** satu hook `useAskDocument` memakai adapter; switch via config.

### 4.2 Chat UI

- Route `app/(dashboard)/documents/[id]/ask/page.tsx`.
- `ChatMessageList`: bubble user vs assistant; auto-scroll; indikator "mengetik…" saat streaming.
- `ChatComposer` (RHF + Zod): tidak kosong, minimal 3 karakter, maksimal 1000 (sesuai `AskQuestionRequest`).
- Tombol kirim disabled saat streaming berjalan.

**Deliverable:** kirim pertanyaan → jawaban muncul bertahap (streaming UX).

### 4.3 Markdown Rendering

- Render `answer` dengan React Markdown + remark-gfm (tabel, list, code).
- Sanitasi & styling konsisten design token; angka dalam jawaban tetap terbaca (mono untuk blok kode/tabel angka bila relevan).

**Deliverable:** jawaban kaya-format aman dan rapi.

### 4.4 Citations & Source References

- `CitationList` di bawah jawaban: untuk tiap `Citation` tampilkan `source` (mis. "Chunk 1 (Halaman 52)"), badge `page`, dan `content_snippet`.
- Komponen `SourcePageChip` (dari Phase 1/3) menandai halaman; klik = tooltip/expand snippet.

> **Catatan:** "Buka isi halaman penuh" ditunda karena tidak ada endpoint `pages/{n}` di OpenAPI. UI cukup menampilkan `content_snippet` + nomor halaman. Komponen extensible untuk endpoint masa depan.

**Deliverable:** referensi sumber + halaman tampil per jawaban.

### 4.5 Conversation History (per dokumen)

- Zustand store `useChatStore` dengan `persist` (key = `chat:{documentId}`).
- Struktur: `messages: { id, role, content, citations?, createdAt }[]` per `documentId`.
- Aksi: tambah pesan, set streaming partial, finalize, clear conversation.
- Tampilkan riwayat saat membuka kembali halaman ask dokumen yang sama.

> **Catatan:** Riwayat **hanya** tersimpan di perangkat (localStorage). Tidak sinkron lintas device — komunikasikan ke user (mis. tombol "Hapus riwayat").

**Deliverable:** riwayat percakapan bertahan antar sesi pada perangkat sama.

### 4.6 RAG State Machine & Empty/Error

- State: `READY → TYPING → SUBMITTED → RETRIEVING → GENERATING → ANSWERED` (+ `NO_RESULTS`, `ERROR`).
- `NO_RESULTS`: jawaban kosong/tanpa citations → pesan "Tidak ditemukan jawaban relevan, coba pertanyaan lain."
- `ERROR`: network/5xx → toast + tombol kirim ulang (pesan terakhir dipertahankan).
- Gating: chat hanya aktif jika dokumen `COMPLETED` (doc_chunk tersedia).

**Deliverable:** semua jalur (kosong/gagal/sukses) tertangani.

### 4.7 Final Polish

- Animasi Motion: masuknya bubble, transisi halaman, micro-interactions.
- Magic UI: efek pada loading & angka penting (number ticker di dashboard).
- A11y: `aria-live="polite"` pada area jawaban; focus kembali ke composer setelah kirim; navigasi keyboard.
- Konsistensi loading/empty/error di seluruh app; audit token & font final.

**Deliverable:** aplikasi terasa halus dan konsisten end-to-end.

---

## API Endpoints (Phase 4)

| Method · Path | Hook | Catatan |
|---------------|------|---------|
| `POST /documents/{id}/ask` | `useAskDocument` | Body `{question}` (1–1000 char); respons `{answer, citations[]}` |

### Request / Response

```json
// Request
{ "question": "Berapa jumlah saham yang ditawarkan dalam IPO ini?" }

// Response (data)
{
  "answer": "Berdasarkan prospektus, ... 1.500.000.000 lembar ... Rp 850 per saham (Halaman 52-53).",
  "citations": [
    { "source": "Chunk 1 (Halaman 52)", "page": 52,
      "content_snippet": "Perseroan menawarkan sebanyak 1.500.000.000 ..." }
  ]
}
```

---

## RAG Interaction Flow

```mermaid
sequenceDiagram
    actor User
    participant FE as Chat Panel
    participant Store as useChatStore (Zustand)
    participant BFF as BFF
    participant API as Backend /ask

    User->>FE: Ketik pertanyaan (≥3 char)
    FE->>Store: push user message
    FE->>BFF: POST /api/bff/documents/{id}/ask {question}
    BFF->>API: POST + Bearer
    API-->>BFF: { answer, citations }
    BFF-->>FE: envelope.data
    FE->>FE: adapter emit token bertahap (typewriter)
    FE->>Store: finalize assistant message + citations
    FE-->>User: Jawaban (Markdown) + CitationList (page + snippet)
    Note over FE: citations kosong → NO_RESULTS<br/>error → ERROR + kirim ulang
```

---

## RAG State Machine

```mermaid
stateDiagram-v2
    [*] --> READY: Dokumen COMPLETED (doc_chunk siap)
    READY --> TYPING: User mengetik
    TYPING --> SUBMITTED: Enter / kirim
    SUBMITTED --> RETRIEVING: Request /ask
    RETRIEVING --> GENERATING: Konteks ditemukan
    RETRIEVING --> NO_RESULTS: Tanpa citations relevan
    NO_RESULTS --> READY: Coba pertanyaan lain
    GENERATING --> ANSWERED: Streaming UX selesai
    ANSWERED --> TYPING: Follow-up
    SUBMITTED --> ERROR: Network / 5xx
    ERROR --> TYPING: Kirim ulang
```

---

## Data / Schema yang Terlibat

| Schema | Field |
|--------|-------|
| `AskQuestionRequest` | `question` (string, 1–1000) |
| `AskQuestionResponse.data` | `answer` (string), `citations` (Citation[]) |
| `Citation` | `source` (string), `page` (int\|null), `content_snippet` (string) |
| `ChatMessage` (client) | `id, role, content, citations?, createdAt` |

---

## Integration Notes

- **Streaming-agnostik:** UI hanya tahu `AsyncIterable<string>` + `final`; mengganti transport tidak menyentuh komponen chat.
- **Validasi input:** batas 1000 char selaras `AskQuestionRequest`; cegah submit kosong.
- **History client-side:** gunakan `persist`; sediakan migrasi versi store agar perubahan struktur tidak merusak data lama.
- **Citations toleran:** Zod `Citation` boleh `.passthrough()` (field ekstra seperti `distance` diabaikan UI).
- **Gating:** nonaktifkan composer jika status dokumen ≠ `COMPLETED`.
- **Disclaimer:** ingatkan bahwa jawaban berbasis dokumen, bukan saran investasi.

---

## Validation / Manual Test Checklist

- [ ] Kirim pertanyaan → jawaban muncul bertahap (efek streaming).
- [ ] Validasi: input < 3 char ditolak; > 1000 char dicegah.
- [ ] Citations tampil dengan `source` + `page` + `content_snippet`.
- [ ] Jawaban Markdown (tabel/list) ter-render rapi.
- [ ] Riwayat bertahan setelah refresh / buka ulang halaman dokumen sama.
- [ ] Dokumen berbeda → riwayat terpisah (key per `documentId`).
- [ ] Tanpa citations → state `NO_RESULTS` dengan pesan ramah.
- [ ] Matikan backend → `ERROR` + tombol kirim ulang (pertanyaan dipertahankan).
- [ ] Composer terkunci bila dokumen belum `COMPLETED`.
- [ ] `aria-live` membacakan jawaban; fokus kembali ke composer setelah kirim.
- [ ] Animasi & loading konsisten di seluruh app (audit akhir token/font).
