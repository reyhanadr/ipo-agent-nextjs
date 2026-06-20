# Document Upload — User Flow Diagram

> **Tujuan:** Mendeskripsikan alur interaksi user dari halaman upload dokumen hingga mendapatkan hasil ekstraksi — mencakup validasi, job processing, streaming progress, dan tampilan hasil akhir.

---

## User Flow Overview

```mermaid
flowchart LR
    subgraph UPLOAD["📤 Upload"]
        A1["User memilih file PDF"]
    end
    style UPLOAD fill:#d6eaf8,stroke:#2980b9

    subgraph VALIDATE["✅ Validasi"]
        A2["Frontend validasi + kirim ke API"]
    end
    style VALIDATE fill:#fdebd0,stroke:#e67e22

    subgraph PROCESS["⚙️ Processing"]
        A3["Job diproses oleh Worker"]
    end
    style PROCESS fill:#d5f5e3,stroke:#27ae60

    subgraph RESULT["📊 Hasil"]
        A4["Hasil ekstraksi ditampilkan"]
    end
    style RESULT fill:#e8daef,stroke:#8e44ad

    A1 --> A2 --> A3 --> A4
```

---

## Sequence Diagram — Upload & Polling

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend
    participant API as Backend API<br/>(FastAPI)
    participant Worker as Job Processor<br/>(ARQ Worker)
    participant DB as Database<br/>(PostgreSQL)

    %% ── Upload Phase ──
    User->>FE: Pilih file PDF & klik Upload
    FE->>FE: Validasi client-side<br/>(tipe = application/pdf,<br/>ukuran ≤ 50 MB)

    alt Validasi Gagal
        FE-->>User: Tampilkan pesan error<br/>("File harus PDF, maks 50 MB")
    else Validasi Lulus
        FE->>API: POST /api/v1/documents<br/>(Authorization: Bearer <token>)<br/>(multipart/form-data, file=PDF)

        Note over API: Validasi MIME & ukuran ulang<br/>SHA-256 hash file<br/>Cek idempotensi via file_hash

        alt File Duplikat (hash sama)
            API-->>FE: 202 Accepted<br/>{document_id, job_id, status: "COMPLETED",<br/> message: "Document already exists..."}
            FE-->>User: "Dokumen sudah pernah diupload.<br/>Menampilkan hasil..."
        else File Baru
            API->>DB: INSERT document (status=QUEUED)
            API->>DB: INSERT job (stage=PARSE, status=QUEUED)
            API->>Worker: Enqueue run_extraction_task(doc_id, job_id)
            API-->>FE: 202 Accepted<br/>{document_id, job_id, status: "QUEUED",<br/> message: "File uploaded successfully..."}

            FE-->>User: Tampilkan progress bar<br/>status: "Menunggu antrian..."
        end
    end

    %% ── Processing Phase ──
    Worker->>DB: Update job → RUNNING (progress=10%)
    Worker->>DB: Update doc → PARSING
    Worker->>API: Publish progress via Redis pub/sub

    FE->>API: GET /jobs/{job_id}/stream (SSE)

    loop SSE Streaming (real-time)
        API-->>FE: data: {status: "RUNNING", progress: 10}
        FE-->>User: Progress bar 10% — "Parsing dokumen..."

        Worker->>Worker: parse_document_node()
        API-->>FE: data: {status: "PARSED", progress: 30}
        FE-->>User: Progress bar 30% — "Dokumen terparse"

        Worker->>Worker: Parallel extraction (4 agents)
        API-->>FE: data: {status: "EXTRACTING", progress: 40}
        FE-->>User: Progress bar 40% — "Ekstraksi data..."

        Worker->>Worker: Validation + Synthesis
        API-->>FE: data: {status: "SYNTHESIZING", progress: 80}
        FE-->>User: Progress bar 80% — "Menyusun rekomendasi..."

        Worker->>DB: Persist 11 tabel hasil
        Worker->>API: Publish progress 100%
        API-->>FE: data: {status: "DONE", progress: 100}
        FE-->>User: Progress bar 100% ✅ "Selesai!"
    end

    alt Gagal di Tengah Pipeline
        Worker->>API: Publish {status: "FAILED", error: "..."}
        API-->>FE: data: {status: "FAILED", progress: X}
        FE-->>User: Tampilkan error + tombol Retry
    end

    %% ── Result Phase ──
    User->>FE: Lihat hasil ekstraksi
    FE->>API: GET /documents/{id}/result
    API->>DB: SELECT company_profile, ipo_detail
    API-->>FE: Data terstruktur (JSON)
    FE-->>User: Tampilkan ringkasan profil + IPO

    User->>FE: Lihat rekomendasi
    FE->>API: GET /documents/{id}/recommendation
    API-->>FE: {decision, confidence, summary}
    FE-->>User: Tampilkan BUY / CAUTIOUS / AVOID<br/>+ confidence score
```

---

## State Transitions (Frontend View)

```mermaid
stateDiagram-v2
    [*] --> IDLE: Buka halaman upload
    IDLE --> VALIDATING: User memilih file
    VALIDATING --> UPLOADING: Validasi lulus
    VALIDATING --> VALIDATION_ERROR: File tidak valid
    VALIDATION_ERROR --> IDLE: User ganti file

    UPLOADING --> QUEUED: API response 202
    UPLOADING --> UPLOAD_ERROR: Network / server error
    UPLOAD_ERROR --> IDLE: User retry

    QUEUED --> PROCESSING: Worker mulai
    PROCESSING --> PARSING: Parsing PDF
    PARSING --> EXTRACTING: Ekstraksi multi-agent
    EXTRACTING --> VALIDATING_RESULTS: Grounding check
    VALIDATING_RESULTS --> SYNTHESIZING: Lolos validasi
    VALIDATING_RESULTS --> EXTRACTING: Retry (max 2×)
    SYNTHESIZING --> COMPLETED: Hasil tersimpan
    SYNTHESIZING --> FAILED: Error fatal

    COMPLETED --> VIEWING_RESULT: User lihat hasil
    FAILED --> IDLE: User upload ulang / retry
```

---

## Interaksi Utama

| # | Interaksi | Aksi User | Respon Sistem |
|---|-----------|-----------|---------------|
| 1 | **Pilih file** | Klik browse / drag-drop PDF | Preview nama & ukuran file |
| 2 | **Upload** | Klik tombol "Upload & Analisis" | Progress bar muncul, status "Mengunggah..." |
| 3 | **Menunggu** | — | SSE streaming progress: PARSING → EXTRACTING → SYNTHESIZING → DONE |
| 4 | **Lihat hasil** | Klik tab/dashboard hasil | Data terstruktur ditampilkan (profil, IPO, finansial, dll.) |
| 5 | **Lihat rekomendasi** | Klik "Rekomendasi" | Keputusan + confidence + skenario |
| 6 | **Error** | — | Pesan error deskriptif + tombol "Coba Lagi" |

---

## API Endpoints Terkait

| Method | Path | Auth | Deskripsi |
|--------|------|------|-----------|
| `POST` | `/api/v1/documents` | Bearer | Upload PDF (multipart, field: `file`), return `document_id` + `job_id` |
| `GET` | `/api/v1/documents/{id}` | Bearer | Status & metadata dokumen |
| `GET` | `/api/v1/documents/{id}/result` | Bearer | Hasil ekstraksi (company_profile + ipo_detail) |
| `GET` | `/api/v1/documents/{id}/financials` | Bearer | Laporan keuangan & alokasi dana |
| `GET` | `/api/v1/documents/{id}/valuation` | Bearer | Metrik valuasi (PER, PBV, DER) |
| `GET` | `/api/v1/documents/{id}/ownership` | Bearer | Struktur kepemilikan & dilusi |
| `GET` | `/api/v1/documents/{id}/affiliates` | Bearer | Relasi afiliasi korporat |
| `GET` | `/api/v1/documents/{id}/evidence` | Bearer | Grounding evidence & confidence scores |
| `GET` | `/api/v1/documents/{id}/recommendation` | Bearer | Rekomendasi investasi |
| `GET` | `/api/v1/documents/{id}/scenarios` | Bearer | Proyeksi skenario (WORST/MODERATE/BEST) |
| `GET` | `/api/v1/documents/{id}/anomalies` | Bearer | Red flags & anomali terdeteksi |
| `GET` | `/api/v1/documents/{id}/report` | Bearer | Laporan lengkap terkompilasi |
| `POST` | `/api/v1/documents/{id}/retry` | Bearer | Retry pipeline ekstraksi |
| `POST` | `/api/v1/documents/{id}/review` | Bearer | Submit HITL review (APPROVED/OVERRIDDEN) |
| `GET` | `/api/v1/jobs/{job_id}` | Bearer | Poll status job (stage, progress, error) |
| `GET` | `/api/v1/jobs/{job_id}/stream` | Bearer | SSE streaming real-time progress |
| `POST` | `/api/v1/jobs/{job_id}/retry` | Bearer | Retry job gagal |

---

## Quality Checklist

- [x] Menggunakan sequence diagram untuk interaksi antar komponen
- [x] State penting tercakup: Uploading, Processing (QUEUED → RUNNING → PARSING → EXTRACTING → SYNTHESIZING → DONE), Failed
- [x] Interaksi User → Frontend → API → Worker → Database jelas
- [x] Flow SSE streaming untuk real-time progress
- [x] Mencakup retry dan error handling
- [x] Security: BearerAuth di setiap request API
- [x] Idempotensi upload via SHA-256 file hash
- [x] Referensi API endpoints spesifik sesuai OpenAPI
- [x] Response format 202 Accepted untuk upload baru & duplikat
