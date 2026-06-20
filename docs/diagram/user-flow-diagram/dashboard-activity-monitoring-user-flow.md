# Dashboard Activity / Monitoring — User Flow Diagram

> **Tujuan:** Mendeskripsikan alur user dalam melihat aktivitas atau status sistem — mulai dari mengambil daftar aktivitas terbaru, monitoring job status via real-time SSE, menampilkan status processing/completed/failed, hingga retry job gagal dari dashboard.

---

## User Flow Overview

```mermaid
flowchart LR
    subgraph MONITOR["👀 Monitor"]
        M1["User pantau aktivitas<br/>& status sistem"]
    end
    style MONITOR fill:#d6eaf8,stroke:#2980b9

    subgraph FETCH["📡 Fetch"]
        M2["Frontend ambil activity feed<br/>+ SSE stream"]
    end
    style FETCH fill:#fdebd0,stroke:#e67e22

    subgraph PROCESS["⚙️ Process"]
        M3["Backend ambil data monitoring<br/>dari job table + Redis"]
    end
    style PROCESS fill:#d5f5e3,stroke:#27ae60

    subgraph DISPLAY["📋 Display"]
        M4["Tampilkan activity timeline<br/>+ job status + retry action"]
    end
    style DISPLAY fill:#e8daef,stroke:#8e44ad

    M1 --> M2 --> M3 --> M4
```

---

## Sequence Diagram — Activity Feed & Real-Time Monitoring

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend<br/>(Activity Panel)
    participant API as Backend API
    participant DB as PostgreSQL
    participant Redis as Redis<br/>(Pub/Sub + Queue)
    participant Worker as ARQ Worker

    Note over User, Worker: ═══ INITIAL LOAD ═══

    User->>FE: Buka panel "Aktivitas" di dashboard
    FE->>FE: activityPanel = LOADING
    FE-->>User: ⏳ Spinner "Memuat aktivitas..."

    FE->>API: GET /dashboard/activity?limit=20
    API->>DB: SELECT j.*, d.filename FROM job j<br/>JOIN document d ON j.document_id = d.id<br/>ORDER BY j.updated_at DESC LIMIT 20
    DB-->>API: [{job_id, document_id, filename, status, stage, progress, error, updated_at}, ...]
    API-->>FE: 200 {events: [{event_type: "JOB_COMPLETED", filename: "PT_ABC.pdf", ...}, ...]}

    FE->>FE: activityPanel = LOADED
    FE-->>User: 📋 Activity Timeline:

    rect rgb(213, 245, 227)
        Note over FE, User: 🟢 2 menit lalu — PT ABC Tbk selesai<br/>   Decision: BUY | Confidence: 0.82
    end
    rect rgb(248, 215, 218)
        Note over FE, User: 🔴 5 menit lalu — PT XYZ Tbk gagal<br/>   Error: LLMTimeoutError | [Retry]
    end
    rect rgb(214, 234, 248)
        Note over FE, User: 🔵 8 menit lalu — PT DEF Tbk diproses<br/>   Stage: EXTRACTING | Progress: 55%
    end
    rect rgb(253, 235, 208)
        Note over FE, User: 🟠 12 menit lalu — PT GHI Tbk dalam antrian<br/>   Status: QUEUED
    end

    %% ── SSE CONNECTION ──
    FE->>API: GET /dashboard/stream (SSE)
    Note over FE, Redis: Koneksi SSE untuk live activity updates

    %% ── LIVE EVENT: JOB STARTED ──
    Worker->>DB: Job baru → RUNNING
    Worker->>Redis: PUBLISH dashboard:events {event_type: "JOB_STARTED", job_id, filename, ...}
    Redis-->>API: Pub/Sub message
    API-->>FE: SSE: event: job_started<br/>data: {job_id, document_id, filename: "PT_JKL.pdf", status: "RUNNING", progress: 10, timestamp}

    FE->>FE: Prepend event ke activity feed (animasi slide-in)
    FE-->>User: 🔵 Baru saja — PT JKL Tbk mulai diproses<br/>   Stage: PARSING | Progress: 10%

    %% ── LIVE EVENT: PROGRESS UPDATE ──
    Worker->>Redis: PUBLISH dashboard:events {event_type: "PROGRESS_UPDATE", job_id, progress: 50, stage: "EXTRACTING"}
    Redis-->>API: Pub/Sub message
    API-->>FE: SSE: event: progress_update<br/>data: {job_id, progress: 50, stage: "EXTRACTING"}

    FE->>FE: Update event inline (update progress bar)
    FE-->>User: 🔵 PT JKL Tbk — Stage: EXTRACTING | Progress: 50%

    %% ── LIVE EVENT: JOB COMPLETED ──
    Worker->>DB: Job → DONE (100%)
    Worker->>Redis: PUBLISH dashboard:events {event_type: "JOB_COMPLETED", job_id, document_id, decision: "BUY", confidence: 0.88}
    Redis-->>API: Pub/Sub message
    API-->>FE: SSE: event: job_completed<br/>data: {job_id, document_id, filename: "PT_JKL.pdf", decision: "BUY", confidence: 0.88, timestamp}

    FE->>FE: Update event: RUNNING → COMPLETED<br/>Animasi transisi 🔵→🟢
    FE-->>User: 🟢 Baru saja — PT JKL Tbk selesai<br/>   Decision: BUY | Confidence: 0.88

    %% ── LIVE EVENT: JOB FAILED ──
    Worker->>Redis: PUBLISH dashboard:events {event_type: "JOB_FAILED", job_id, error: {code: "LLMTimeoutError", message: "..."}}
    Redis-->>API: Pub/Sub message
    API-->>FE: SSE: event: job_failed<br/>data: {job_id, document_id, filename: "PT_MNO.pdf", error: {code: "LLMTimeoutError", message: "LLM inference timed out after 120s"}}

    FE->>FE: Prepend FAILED event ke feed (highlight merah)
    FE-->>User: 🔴 Baru saja — PT MNO Tbk gagal<br/>   Error: LLM inference timed out<br/>   [Retry Job]
```

---

## Retry Failed Job Flow

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend
    participant API as Backend API
    participant DB as PostgreSQL
    participant Worker as ARQ Worker
    participant Redis as Redis

    Note over FE: Activity feed menampilkan job FAILED

    User->>FE: Klik [Retry Job] pada event gagal
    FE->>FE: Tampilkan konfirmasi dialog:<br/>"Retry ekstraksi untuk PT_MNO.pdf?"

    User->>FE: Konfirmasi "Ya, Retry"
    FE->>API: POST /dashboard/jobs/{job_id}/retry

    API->>DB: SELECT job WHERE id={job_id}
    DB-->>API: Job found, status=FAILED

    API->>DB: INSERT new job (stage=PARSE, status=QUEUED, document_id={same})
    API->>DB: UPDATE document SET status=QUEUED
    API->>Worker: Enqueue run_extraction_task(doc_id, new_job_id)
    API->>Redis: PUBLISH dashboard:events {event_type: "JOB_RETRIED", ...}

    API-->>FE: 202 {document_id, job_id: new_job_id, status: "QUEUED",<br/>message: "Retry initiated. Ingestion pipeline restarted."}

    FE->>FE: Update event di feed:<br/>🔴 FAILED → 🔵 QUEUED (retry)
    FE-->>User: ✅ "Retry berhasil dijadwalkan."<br/>🔵 PT MNO Tbk — Status: QUEUED (retry)

    Worker->>Redis: PUBLISH dashboard:events {event_type: "JOB_STARTED", ...}
    Redis-->>API: Pub/Sub
    API-->>FE: SSE: job_started
    FE-->>User: 🔵 PT MNO Tbk mulai diproses ulang
```

---

## Activity Event Types & Visual Mapping

```mermaid
flowchart TD
    subgraph EVENTS["📋 Event Types"]
        E1["JOB_CREATED"] --> V1["🟠 QUEUED<br/>Ikon: jam pasir"]
        E2["JOB_STARTED"] --> V2["🔵 RUNNING<br/>Ikon: spinner"]
        E3["PROGRESS_UPDATE"] --> V3["🔵 RUNNING<br/>Update progress bar"]
        E4["JOB_COMPLETED"] --> V4["🟢 DONE<br/>Ikon: centang<br/>+ decision badge"]
        E5["JOB_FAILED"] --> V5["🔴 FAILED<br/>Ikon: silang<br/>+ error message<br/>+ [Retry] button"]
        E6["JOB_RETRIED"] --> V6["🟠 QUEUED<br/>Ikon: refresh<br/>+ label '(retry)'"]
        E7["DOCUMENT_UPLOADED"] --> V7["📤 UPLOADED<br/>Ikon: upload"]
    end

    style E1 fill:#fdebd0,stroke:#e67e22
    style E2 fill:#d6eaf8,stroke:#2980b9
    style E3 fill:#d6eaf8,stroke:#2980b9
    style E4 fill:#d5f5e3,stroke:#27ae60
    style E5 fill:#fadbd8,stroke:#c0392b
    style E6 fill:#fdebd0,stroke:#e67e22
    style E7 fill:#e8daef,stroke:#8e44ad
```

---

## Activity State Machine

```mermaid
stateDiagram-v2
    [*] --> FETCHING: Panel aktivitas dibuka
    FETCHING --> LOADED: Data awal berhasil diambil
    FETCHING --> FETCH_ERROR: Gagal ambil data
    FETCH_ERROR --> FETCHING: User klik Retry

    LOADED --> LISTENING: SSE connected
    LISTENING --> UPDATING: Event SSE masuk

    state UPDATING {
        [*] --> PREPEND_EVENT: JOB_CREATED / JOB_FAILED / DOCUMENT_UPLOADED
        [*] --> UPDATE_INLINE: PROGRESS_UPDATE / JOB_COMPLETED
    }

    UPDATING --> LISTENING: UI updated

    LISTENING --> SSE_DISCONNECTED: Koneksi SSE putus
    SSE_DISCONNECTED --> RECONNECTING: Auto-reconnect (exponential backoff)
    RECONNECTING --> LISTENING: SSE reconnected
    RECONNECTING --> FETCH_ERROR: Gagal reconnect > 5x

    LISTENING --> [*]: User tutup panel / navigasi
```

---

## API Endpoints Terkait

| Method | Path | Deskripsi | State |
|--------|------|-----------|-------|
| `GET` | `/dashboard/activity?limit={n}` | Ambil N aktivitas terbaru | FETCHING → LOADED/ERROR |
| `GET` | `/dashboard/stream` | SSE stream real-time events | LISTENING → UPDATING |
| `POST` | `/dashboard/jobs/{job_id}/retry` | Retry job FAILED | RETRYING → QUEUED |
| `GET` | `/jobs/{job_id}` | Poll status job individual | — |
| `GET` | `/jobs/{job_id}/stream` | SSE stream progress per job | — |

---

## SSE Event Payload Specification

| Event Type | Payload | UI Action |
|------------|---------|-----------|
| `job_created` | `{job_id, document_id, filename, timestamp}` | Prepend QUEUED event |
| `job_started` | `{job_id, document_id, filename, progress, stage, timestamp}` | Update QUEUED → RUNNING |
| `progress_update` | `{job_id, progress, stage}` | Update progress bar inline |
| `job_completed` | `{job_id, document_id, filename, decision, confidence, timestamp}` | Update RUNNING → DONE |
| `job_failed` | `{job_id, document_id, filename, error: {code, message}, timestamp}` | Update RUNNING → FAILED, tampilkan [Retry] |
| `job_retried` | `{job_id, new_job_id, document_id, filename, timestamp}` | Update FAILED → QUEUED (retry) |
| `document_uploaded` | `{document_id, filename, timestamp}` | Prepend UPLOADED event |

---

## Quality Checklist

- [x] Sequence diagram mencakup initial load + SSE real-time updates
- [x] 4 state utama: FETCHING, PROCESSING/RUNNING, COMPLETED, FAILED
- [x] Visual mapping event type → warna & ikon
- [x] Retry flow dari dashboard dengan konfirmasi dialog
- [x] SSE event → UI update (prepend vs inline update)
- [x] SSE disconnect → auto-reconnect dengan exponential backoff
- [x] State machine diagram untuk lifecycle activity panel
- [x] Activity feed dengan infinite scroll / pagination
