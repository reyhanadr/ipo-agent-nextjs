# Ask Document (RAG) — User Flow Diagram

> **Tujuan:** Mendeskripsikan alur interaksi user saat mengajukan pertanyaan natural-language terhadap dokumen prospektus yang telah diproses — menggunakan Retrieval-Augmented Generation (RAG) dengan vector similarity search pada `doc_chunk` dan LLM untuk menghasilkan jawaban beserta referensi halaman sumber.

---

## User Flow Overview

```mermaid
flowchart LR
    subgraph ASK["❓ Ajukan Pertanyaan"]
        C1["User ketik pertanyaan<br/>tentang dokumen"]
    end
    style ASK fill:#d6eaf8,stroke:#2980b9

    subgraph RETRIEVE["🔍 Retrieval"]
        C2["Sistem cari chunk relevan<br/>via cosine similarity"]
    end
    style RETRIEVE fill:#fdebd0,stroke:#e67e22

    subgraph GENERATE["🧠 Generate"]
        C3["LLM susun jawaban<br/>dari konteks chunk"]
    end
    style GENERATE fill:#d5f5e3,stroke:#27ae60

    subgraph ANSWER["💬 Jawaban"]
        C4["Jawaban + referensi halaman<br/>ditampilkan ke user"]
    end
    style ANSWER fill:#e8daef,stroke:#8e44ad

    C1 --> C2 --> C3 --> C4
```

---

## Sequence Diagram — RAG Ask Document

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend<br/>(Chat / Ask Panel)
    participant API as Backend API
    participant RAG as RAGService
    participant EMBED as Embedding Client<br/>(Ollama / Google / OpenAI)
    participant VEC as PostgreSQL<br/>pgvector (doc_chunk)
    participant LLM as LLM Provider

    Note over User, LLM: Prasyarat: Dokumen sudah diproses & doc_chunk tersedia

    %% ── Question Input ──
    User->>FE: Ketik pertanyaan di chat box
    Note over User, FE: Contoh:<br/>"Berapa jumlah saham yang ditawarkan<br/>dalam IPO ini?"

    FE->>FE: Validasi input:<br/>- Tidak kosong<br/>- Minimal 3 karakter
    FE->>API: POST /api/v1/documents/{id}/ask<br/>(Authorization: Bearer <token>)<br/>{question: "..."}

    %% ── Retrieval Phase ──
    API->>RAG: answer_document_question(doc_id, question)

    Note over RAG: ═══ RETRIEVAL ═══

    RAG->>EMBED: Embed pertanyaan user<br/>→ query_vector (1024 dim)
    EMBED-->>RAG: [0.031, -0.028, ..., 0.015]

    RAG->>VEC: SELECT * FROM doc_chunk<br/>WHERE document_id = {id}<br/>ORDER BY embedding <=> query_vector<br/>LIMIT 5

    Note over VEC: pgvector cosine similarity<br/>menggunakan operator <=>

    VEC-->>RAG: Top-5 chunk relevan:<br/>[{page_no: 12, content: "...", distance: 0.12},<br/> {page_no: 14, content: "...", distance: 0.18},<br/> {page_no: 3, content: "...", distance: 0.22},<br/> {page_no: 15, content: "...", distance: 0.25},<br/> {page_no: 8, content: "...", distance: 0.30}]

    alt Tidak Ada Chunk Relevan (distance > threshold)
        RAG-->>API: {answer: "Maaf, tidak ditemukan informasi<br/>yang relevan dalam dokumen.", citations: []}
        API-->>FE: 200 OK — {answer, citations: []}<br/>meta: {retrieval_count: 0}<br/>(jawaban tidak substantif)
        FE-->>User: "❓ Tidak ditemukan jawaban.<br/>Coba pertanyaan lain."
    end

    %% ── Generation Phase ──
    Note over RAG: ═══ GENERATION ═══

    RAG->>LLM: Prompt: "Berdasarkan konteks berikut<br/>dari prospektus IPO...<br/><br/>Konteks (chunk):<br/>[Chunk 1 - Hal 12]: ...<br/>[Chunk 2 - Hal 14]: ...<br/><br/>Pertanyaan: {question}<br/><br/>Jawab dalam Bahasa Indonesia.<br/>Sertakan referensi halaman."

    LLM-->>RAG: {<br/>  answer: "Jumlah saham yang ditawarkan<br/>  dalam IPO ini adalah 1.500.000.000<br/>  (1,5 miliar) saham biasa atas nama.",<br/>  citations: [<br/>    {source: "Chunk 1 (Halaman 52)",<br/>     page: 52,<br/>     content_snippet: "Jumlah Saham Ditawarkan..."},<br/>    {source: "Chunk 3 (Halaman 60)",<br/>     page: 60,<br/>     content_snippet: "Harga Penawaran..."}<br/>  ]<br/>}

    RAG-->>API: {answer, citations}

    %% ── Response ──
    API-->>FE: 200 OK<br/>{<br/>  status: "success",<br/>  data: {<br/>    answer: "Jumlah saham...",<br/>    citations: [<br/>      {source: "Chunk 1 (Halaman 52)",<br/>       page: 52,<br/>       content_snippet: "..."}<br/>    ]<br/>  },<br/>  meta: {timestamp, version}<br/>}

    %% ── Display ──
    FE-->>User: 💬 Tampilkan jawaban dalam chat bubble
    FE-->>User: 📎 Referensi:
    Note over FE, User: 📄 Halaman 52: "Jumlah Saham Ditawarkan...<br/>   adalah sebanyak 1.500.000.000..."<br/>📄 Halaman 60: "Harga Penawaran sebesar<br/>   Rp 975,- setiap saham..."
```

---

## Retrieval Detail Flow

```mermaid
flowchart TD
    subgraph INPUT["❓ Input"]
        Q["Pertanyaan user<br/>dalam Bahasa Indonesia"]
    end
    style INPUT fill:#d6eaf8,stroke:#2980b9

    subgraph EMBED["🔢 Embedding"]
        E1["Embedding Client<br/>aembed_query(question)"]
        E2["Query vector<br/>1024 dimensi"]
        E1 --> E2
    end
    style EMBED fill:#fdebd0,stroke:#e67e22

    subgraph SEARCH["🔍 Similarity Search"]
        S1["pgvector cosine similarity<br/>operator &lt;=&gt;"]
        S2["Filter: document_id = {id}"]
        S3["ORDER BY distance ASC<br/>LIMIT 5"]
        S1 --> S2 --> S3
    end
    style SEARCH fill:#d5f5e3,stroke:#27ae60

    subgraph FILTER["📏 Threshold Filter"]
        F1{"distance < threshold?"}
        F2["✅ Gunakan chunk"]
        F3["❌ Abaikan chunk"]
    end
    style FILTER fill:#fadbd8,stroke:#c0392b

    subgraph CONTEXT["📋 Bangun Konteks"]
        C1["Gabungkan chunk terpilih<br/>+ page_no reference"]
    end
    style CONTEXT fill:#e8daef,stroke:#8e44ad

    Q --> E1
    E2 --> S1
    S3 --> F1
    F1 -->|ya| F2 --> C1
    F1 -->|tidak| F3
    C1 --> LLM_CTX["Kontek ke LLM Prompt"]
```

---

## Conversation Flow (Multi-Turn)

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend<br/>Chat Panel
    participant API as Backend API
    participant RAG as RAGService

    User->>FE: "Berapa harga penawaran sahamnya?"
    FE->>API: POST /api/v1/documents/{id}/ask<br/>(Authorization: Bearer <token>)
    API->>RAG: Retrieve + Generate
    RAG-->>API: {answer: "Rp 975,- per saham",<br/> citations: [{source: "Chunk 3 (Halaman 60)",<br/>   page: 60, content_snippet: "..."}]}
    API-->>FE: 200 OK
    FE-->>User: 💬 "Rp 975,- per saham."<br/>📎 Hal 60

    User->>FE: "Bagaimana dengan PER-nya?"
    FE->>API: POST /api/v1/documents/{id}/ask<br/>(Authorization: Bearer <token>)
    Note over API: RAG mencari chunk<br/>tentang PER / valuasi

    API->>RAG: Retrieve + Generate
    RAG-->>API: {answer: "PER dihitung 14.44×<br/>berdasarkan harga penawaran<br/>Rp 975 dan laba per saham...",<br/> citations: [{source: "Chunk 4 (Halaman 75)",<br/>   page: 75, content_snippet: "..."},<br/>  {source: "Chunk 5 (Halaman 95)",<br/>   page: 95, content_snippet: "..."}]}
    API-->>FE: 200 OK
    FE-->>User: 💬 "PER 14.44× berdasarkan<br/>harga penawaran Rp 975..."<br/>📎 Hal 75, Hal 95

    User->>FE: "Siapa pemegang saham utama?"
    FE->>API: POST /api/v1/documents/{id}/ask<br/>(Authorization: Bearer <token>)
    API->>RAG: Retrieve + Generate
    RAG-->>API: {answer: "Pemegang saham utama...", citations: [...]}
    API-->>FE: 200 OK
    FE-->>User: 💬 "Pemegang saham utama adalah..."<br/>📎 Referensi relevan
```

---

## State Transitions (RAG View)

```mermaid
stateDiagram-v2
    [*] --> READY: Dokumen selesai diproses<br/>(doc_chunk tersedia)
    READY --> TYPING: User mengetik pertanyaan
    TYPING --> SUBMITTED: User kirim / tekan Enter
    SUBMITTED --> RETRIEVING: System cari chunk relevan
    RETRIEVING --> GENERATING: Konteks ditemukan
    RETRIEVING --> NO_RESULTS: Tidak ada chunk relevan
    NO_RESULTS --> READY: User coba pertanyaan lain
    GENERATING --> ANSWERED: Jawaban ditampilkan
    ANSWERED --> TYPING: User ajukan follow-up
    ANSWERED --> VIEWING_REF: User klik referensi
    VIEWING_REF --> TYPING: User kembali ke chat
    VIEWING_REF --> ANSWERED: User tutup referensi

    SUBMITTED --> ERROR: Network / server error
    ERROR --> TYPING: User retry
```

---

## Komponen RAG & Teknologi

| Komponen | Teknologi | Peran |
|----------|-----------|------|
| **Embedding** | Ollama (`jina-embeddings-v5`) / Google (`text-embedding-004`) / OpenAI (`text-embedding-3-small`) | Mengubah pertanyaan user menjadi vector 1024 dimensi |
| **Vector Store** | PostgreSQL + pgvector (`VECTOR(1024)`) | Menyimpan embedding chunk dokumen + similarity search |
| **Similarity Metric** | Cosine similarity (`<=>` operator) | Mencari chunk paling relevan dengan pertanyaan |
| **LLM** | Ollama (Llama 3) / Google Gemini / OpenAI GPT | Generasi jawaban natural-language berdasarkan konteks chunk |
| **Chunk Storage** | `doc_chunk` table | Menyimpan teks + page_no + embedding per potongan dokumen |

---

## API Endpoint Terkait

| Method | Path | Auth | Deskripsi |
|--------|------|------|-----------|
| `POST` | `/api/v1/documents/{id}/ask` | Bearer | Ajukan pertanyaan natural-language, return jawaban + citations |

### Request Format

```json
{
  "question": "Berapa jumlah saham yang ditawarkan dalam IPO ini?"
}
```

### Response Format

```json
{
  "status": "success",
  "data": {
    "answer": "Jumlah saham yang ditawarkan dalam IPO ini adalah 1.500.000.000 (1,5 miliar) saham biasa atas nama.",
    "citations": [
      {
        "source": "Chunk 1 (Halaman 52)",
        "page": 52,
        "content_snippet": "Perseroan menawarkan sebanyak 1.500.000.000 (satu miliar lima ratus juta) saham biasa atas nama..."
      },
      {
        "source": "Chunk 3 (Halaman 60)",
        "page": 60,
        "content_snippet": "Harga Penawaran Akhir ditetapkan sebesar Rp 975 (sembilan ratus tujuh puluh lima Rupiah) setiap saham..."
      }
    ]
  },
  "meta": {
    "timestamp": "2026-06-20T10:30:00Z",
    "version": "1.0"
  }
}
```

---

## Quality Checklist

- [x] Menggambarkan alur RAG dari pertanyaan → retrieval → generasi → jawaban
- [x] Menampilkan vector similarity search di pgvector
- [x] Mencakup threshold filtering untuk chunk tidak relevan
- [x] Menampilkan referensi halaman sumber
- [x] Multi-turn conversation flow dengan konteks berkelanjutan
- [x] State machine diagram untuk RAG interaction
- [x] Request/response format sesuai OpenAPI (field `citations` bukan `references`)
- [x] Security: BearerAuth di setiap request
- [x] Komponen teknologi RAG didokumentasikan
