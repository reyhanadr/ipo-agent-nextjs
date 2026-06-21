<div align="center">
  <br />
  <div>
    <img src="https://img.shields.io/badge/status-active-10B981?style=for-the-badge" alt="Status: Active" />
    <img src="https://img.shields.io/badge/Next.js-16.2-000000?style=for-the-badge&logo=next.js" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript 5" />
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react" alt="React 19" />
    <img src="https://img.shields.io/badge/Bun-runtime-F9F9F9?style=for-the-badge&logo=bun" alt="Bun" />
    <img src="https://img.shields.io/badge/license-MIT-blue?style=for-the-badge" alt="MIT License" />
  </div>
  <br />
</div>

# IPO Agent — Multi-Agent AI Engine for IPO Prospectus Analysis

<p align="center">
  <strong>Upload, analyze, and extract insights from IPO prospectus documents using a multi-agent AI pipeline.</strong>
  <br />
  Instantly parse hundreds of pages of legal and financial data — powered by autonomous LLM agents.
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-demo">Demo</a> •
  <a href="#-getting-started">Getting Started</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-project-structure">Project Structure</a> •
  <a href="#-configuration">Configuration</a> •
  <a href="#-api">API</a> •
  <a href="#-contributing">Contributing</a> •
  <a href="#-license">License</a>
</p>

---

## 📋 Overview

**IPO Agent** is a modern frontend application built with [Next.js 16](https://nextjs.org) (App Router) that serves as the user interface for a multi-agent AI engine specialized in **IPO (Initial Public Offering) prospectus analysis**. The platform enables users to upload dense PDF prospectus documents (often 100+ pages) and automatically extracts, structures, and visualizes:

- **Company profiles** — executive summaries, business pillars, corporate history
- **IPO details** — sector classification, share offerings, pricing, fairness opinions
- **Financial statements** — revenue, profit metrics, fund allocation plans
- **Valuation metrics** — PER, PBV, DER, market capitalization
- **Ownership structures** — pre-IPO and post-IPO breakdowns
- **Affiliate information** — related party transactions and relationships
- **AI-powered recommendations** — SUBSCRIBE / CAUTIOUS / AVOID decisions with confidence scoring
- **Scenario projections** — financial modeling under various assumptions
- **Anomaly detection** — red flags, discrepancies, and risk indicators
- **Grounded evidence** — source page citations for every extracted data point

The system provides a **Real-time streaming job pipeline** with Server-Sent Events (SSE), cross-document **analytics and comparison**, and a **RAG-powered chat interface** for asking natural-language questions about any analyzed document.

---

## ✨ Features

### 📄 Document Upload & Ingestion

| Feature | Description |
|---------|-------------|
| **Drag-and-drop upload** | Intuitive dropzone with file validation |
| **Client-side validation** | PDF type check, 50 MB size limit |
| **Idempotency** | Duplicate detection via file hashing — instantly redirects to existing analysis |
| **Real-time progress** | SSE streaming shows exact stage (parse → extract profile → extract IPO → validate → complete) |

### 🎛️ Dashboard — Command Center

| Feature | Description |
|---------|-------------|
| **Document table** | Sortable, filterable list of all uploaded prospectuses |
| **Activity feed** | Real-time event log of uploads, completions, and failures |
| **Quick overview** | Slide-out sheet with key metrics per document |
| **Cross-document comparison** | Side-by-side comparison of multiple prospectuses |
| **Analytics summary** | Mini dashboard with aggregate statistics |

### 📊 Analytics & Visualization

| Feature | Description |
|---------|-------------|
| **Sector distribution** | Bar chart of analyzed companies by industry |
| **Timeline trends** | Area chart showing activity over time |
| **Valuation benchmarks** | Distribution charts for PER, PBV, DER across documents |
| **Anomaly patterns** | Donut chart categorizing red flags by severity |
| **Fairness opinions** | Pie chart of IN_RANGE / BELOW / ABOVE fairness assessments |
| **Comparison modal** | Deep-dive comparison tool with highlighted best/worst values |

### 📑 11-Tab Analysis Dashboard

Each processed document unlocks a comprehensive multi-tab analysis view:

1. **Company Profile** — Executive summary, business pillars, history
2. **IPO Detail** — Sector, shares offered, pricing, fairness opinion
3. **Financial Information** — Historical statements, fund allocation plans, trend charts
4. **Valuation Metrics** — PER, PBV, DER, market cap with calculation inputs
5. **Ownership Structure** — Pre-IPO and post-IPO ownership breakdowns
6. **Affiliate Information** — Related party details and transaction summaries
7. **AI Recommendation & HITL** — AI decision with confidence meter and human-in-the-loop review
8. **Projection Scenarios** — Financial projections under multiple assumptions
9. **Anomalies & Red Flags** — Detected discrepancies, risks, and warnings
10. **Grounding Evidence** — Source-page citations for all extracted data
11. **Full Report** — Comprehensive generated report

### 💬 RAG Chat — Ask Your Document

- Natural-language Q&A against any processed document
- **Streaming typewriter UX** — answers appear token-by-token for a responsive feel
- **Rich Markdown rendering** — tables, lists, code blocks via React Markdown + GFM
- **Source citations** — every answer includes page-numbered references to the original PDF
- **Conversation history** — persisted per-document in the browser (Zustand + localStorage)
- **Clear conversation** — one-click to reset discussion context

### 🌐 Internationalization

- Full **Bahasa Indonesia** and **English** language support
- Locale-aware number formatting (`id-ID` for Rupiah values)
- Persistent language preference

### 🎨 Design System

- **Tailwind CSS v4** with custom design tokens
- **Typography** — Plus Jakarta Sans (headings), Inter (body), IBM Plex Mono (financial data)
- **Semantic color mapping** — SUBSCRIBE (accent/green), CAUTIOUS (warning/amber), AVOID (danger/red)
- **ShadCN UI** components — accessible, customizable, consistent
- **Framer Motion** animations — smooth transitions and micro-interactions

---

## 🚀 Getting Started

### Prerequisites

- [Bun](https://bun.sh) (v1.2+ recommended)
- A running backend instance of the **IPO Analysis Engine API** (see [API docs](docs/api/openapi.yaml))

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/ipo-agent-nextjs.git
cd ipo-agent-nextjs

# Install dependencies
bun install

# Copy environment variables
cp .env.example .env.local
```

### Environment Variables

Create `.env.local` in the project root:

```env
# Backend API configuration
IPO_API_BASE=http://localhost:8000
IPO_API_KEY=your-api-key-here

# Optional: Use mock server for development
USE_MOCK_SERVER=true
MOCK_API_BASE=http://localhost:9000
MOCK_API_KEY=nandskyayubanget
```

### Development

```bash
# Start the Next.js development server
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Mock Server

For frontend development without a real backend, start the included mock server:

```bash
# In a separate terminal
bun run mock-server.ts
```

Set `USE_MOCK_SERVER=true` in `.env.local` to route all API calls through the mock server. The mock simulates:

- Document upload with validation (PDF type, 50 MB limit, duplicate detection)
- Job processing with real-time SSE progress streaming
- Dashboard stats, activity feed, and document listing
- Extraction results (company profile, IPO details, recommendations)
- Analytics data (sector stats, valuation benchmarks, anomaly patterns)

### Build for Production

```bash
bun run build
bun run start
```

### Lint

```bash
bun run lint
```

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Client (Browser)                         │
│  ┌─────────┐  ┌──────────┐  ┌───────────────────────────┐  │
│  │ UI Layer│→ │ Domain   │→ │ State Layer               │  │
│  │(ShadCN, │  │ Hooks    │  │ ┌──────────┐ ┌─────────┐ │  │
│  │ Motion) │  │(useJob,  │  │ │TanStack  │ │ Zustand │ │  │
│  │         │  │ useAsk)  │  │ │ Query v5 │ │ (client)│ │  │
│  └─────────┘  └──────────┘  │ └──────────┘ └─────────┘ │  │
│                              └───────────┬───────────────┘  │
└──────────────────────────────────────────┼──────────────────┘
                                           │
                    ┌──────────────────────┼──────────────────────┐
                    │         ▲ Next.js Server                   │
                    │  ┌──────────────────────────┐               │
                    │  │ BFF Route Handler        │               │
                    │  │ app/api/bff/[...path]    │               │
                    │  │ - Injects Bearer token   │               │
                    │  │ - Proxies REST + SSE     │               │
                    │  └────────────┬─────────────┘               │
                    └────────────────┼────────────────────────────┘
                                     │
                    ┌────────────────┼────────────────────┐
                    │   ⚙️ IPO Agent Backend (/api/v1)    │
                    │  ┌──────────┐  ┌─────────────────┐  │
                    │  │REST APIs │  │SSE /jobs/{id}/  │  │
                    │  │          │  │stream           │  │
                    │  └──────────┘  └─────────────────┘  │
                    └─────────────────────────────────────┘
```

### Key Architectural Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| **BFF Proxy** | Next.js Route Handler | Hides `API_KEY` from client; same-origin requests eliminate CORS; proxies SSE streams |
| **Server State** | TanStack Query v5 | Caching, retry, polling fallback for job status; `staleTime` for completed entities |
| **Client State** | Zustand | Lightweight; persists upload drafts, active tabs, chat history per document |
| **SSE Consumption** | Fetch + ReadableStream | Enables Bearer auth via BFF; supports abort granularity; avoids EventSource limitations |
| **RAG Streaming** | JSON Typewriter Adapter | Simulates streaming when backend returns single JSON; swappable to true SSE later |
| **Type Safety** | Zod schemas from OpenAPI | Single source of truth; `z.infer` generates compile-time and runtime types |

### Layer Separation

| Layer | Responsibility | Restriction |
|-------|---------------|-------------|
| **UI Components** | Render, animations, user interaction | Cannot call `fetch` directly |
| **Domain Hooks** | Wrap queries/mutations/streams per feature | Cannot store API keys |
| **State Layer** | Server cache (TanStack), UI state (Zustand) | No presentation logic |
| **API Client** | `fetchEnvelope<T>()`, error mapping, types | Cannot know about components |
| **BFF Route Handler** | Inject Bearer, proxy REST + SSE | No business logic |

### Data Flow

All API responses follow a standardized envelope contract:

```typescript
// Success response
interface SuccessEnvelope<T> {
  status: "success";
  data: T;
  meta: { timestamp: string; version: string };
}

// Error response
interface ErrorEnvelope {
  status: "error";
  data: null;
  error: { code: string; message: string; details: Record<string, unknown> };
  meta: { timestamp: string; version: string };
}
```

The `fetchEnvelope<T>()` function automatically unwraps the `data` field and throws an `ApiError` on error responses — so UI components only deal with clean typed data.

---

## 📁 Project Structure

```
ipo-agent-nextjs/
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Root layout (fonts, providers)
│   ├── page.tsx                  # Root → redirects to /dashboard
│   ├── globals.css               # Tailwind v4 + design tokens
│   ├── (dashboard)/              # Dashboard route group
│   │   ├── layout.tsx            # Sidebar + shell layout
│   │   ├── dashboard/page.tsx    # Command Center
│   │   └── analytics/page.tsx    # Cross-document analytics
│   ├── (document)/               # Document route group
│   │   ├── page.tsx              # Upload page (dropzone)
│   │   └── documents/            # Document analysis pages
│   ├── api/bff/[...path]/        # BFF proxy route handler
│   └── styleguide/page.tsx       # Design system reference
│
├── components/                   # React components
│   ├── analysis/                 # Analysis dashboard + tabs
│   │   └── tabs/                 # 11 entity display tabs
│   ├── analytics/                # Cross-document analytics
│   │   └── shared/               # Analytics shared components
│   ├── chat/                     # RAG chat interface
│   ├── dashboard/                # Command Center components
│   │   ├── activity-feed/        # Real-time activity log
│   │   ├── analytics-summary/    # Mini analytics cards
│   │   ├── document-overview/    # Slide-out overview sheet
│   │   ├── document-table/       # Sortable document list
│   │   ├── shared/               # Dashboard shared components
│   │   └── stats-section/        # Summary statistic cards
│   ├── jobs/                     # Job progress panel
│   ├── layouts/                  # Shell + sidebar layouts
│   ├── provider/                 # TanStack Query + Toaster
│   ├── shared/                   # Shared UI components
│   │   ├── confidence-meter.tsx  # AI confidence visualizer
│   │   ├── empty-entity.tsx      # Empty state placeholder
│   │   ├── source-page-chip.tsx  # Page reference badge
│   │   └── status-badge.tsx      # Status indicator badge
│   ├── ui/                       # ShadCN UI primitives
│   └── upload/                   # Dropzone upload component
│
├── lib/                          # Business logic & utilities
│   ├── api/                      # API client + services
│   │   ├── client.ts             # fetchEnvelope<T> + ApiError
│   │   ├── schemas.ts            # Zod schemas (from OpenAPI)
│   │   ├── ask-transport.ts      # RAG streaming adapter
│   │   ├── analytics.service.ts  # Analytics API calls
│   │   ├── dashboard.service.ts  # Dashboard API calls
│   │   └── client.test.ts        # Unit tests
│   ├── hooks/                    # Domain hooks (TanStack Query)
│   │   ├── analytics-keys.ts     # Query key factories
│   │   ├── dashboard-keys.ts
│   │   ├── use-affiliates.ts
│   │   ├── use-analytics-summary.ts
│   │   ├── use-analytics-timeline.ts
│   │   ├── use-ask-document.ts
│   │   ├── use-documents.ts
│   │   ├── use-extraction-result.ts
│   │   ├── use-financials.ts
│   │   ├── use-job-stream.ts
│   │   ├── use-job.ts
│   │   ├── use-ownership.ts
│   │   ├── use-recommendation.ts
│   │   ├── use-scenarios.ts
│   │   ├── use-submit-review.ts
│   │   ├── use-upload-document.ts
│   │   └── use-valuation.ts
│   ├── i18n/                     # Internationalization
│   │   ├── en.ts                 # English translations
│   │   ├── id.ts                 # Indonesian translations
│   │   └── translations.ts       # Language selector
│   ├── stores/                   # Zustand client stores
│   │   ├── chat.store.ts         # RAG conversation history
│   │   ├── compare.store.ts      # Comparison state
│   │   ├── language.store.ts     # i18n language preference
│   │   └── upload.store.ts       # Upload state machine
│   ├── utils/                    # Utility functions
│   │   ├── chart-formatters.ts   # Chart data formatters
│   │   └── formatters.ts         # IDR/number formatters
│   └── utils.ts                  # cn() + format helpers
│
├── docs/                         # Documentation
│   ├── api/openapi.yaml          # Full OpenAPI specification
│   ├── diagram/                  # User flow diagrams
│   ├── guide/                    # User guides
│   ├── logs/                     # Agent response examples
│   └── requirements/             # Phase requirements
│       ├── system-requirements.md # Architecture & decisions
│       ├── phase-1.md            # Foundation & Upload
│       ├── phase-2.md            # Jobs & SSE
│       ├── phase-3.md            # Entity Dashboard
│       └── phase-4.md            # RAG Chat & Polish
│
├── public/                       # Static assets
├── mock-server.ts                # Bun mock backend server
├── next.config.ts                # Next.js configuration
├── tailwind.config.ts            # Tailwind CSS configuration
├── tsconfig.json                 # TypeScript configuration
├── eslint.config.mjs             # ESLint configuration
├── components.json               # ShadCN UI configuration
└── package.json                  # Dependencies & scripts
```

---

## ⚙️ Configuration

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `IPO_API_BASE` | Yes | — | Backend API base URL (e.g. `http://localhost:8000`) |
| `IPO_API_KEY` | Yes | — | Bearer token for API authentication |
| `USE_MOCK_SERVER` | No | `false` | Use mock server instead of real backend |
| `MOCK_API_BASE` | No | `http://localhost:9000` | Mock server URL |
| `MOCK_API_KEY` | No | `nandskyayubanget` | Mock server API key |

### ESLint

The project enforces an **import boundary rule**: UI components (in `components/`) must not import `@/lib/api/client` directly — they must use domain hooks. This ensures clean layer separation.

---

## 🔌 API

The frontend communicates with a **IPO Analysis Engine API** (documented in [docs/api/openapi.yaml](docs/api/openapi.yaml)). All requests are proxied through a BFF (Backend-for-Frontend) route handler at `app/api/bff/[...path]/` to keep the API key server-side.

### Key Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/v1/health` | Liveness probe |
| `POST` | `/api/v1/documents` | Upload PDF prospectus (multipart) |
| `GET` | `/api/v1/documents/{id}` | Get document details |
| `GET` | `/api/v1/jobs/{id}` | Get job status (polling fallback) |
| `GET` | `/api/v1/jobs/{id}/stream` | SSE stream for real-time job progress |
| `POST` | `/api/v1/jobs/{id}/retry` | Retry a failed job |
| `GET` | `/api/v1/documents/{id}/result` | Full extraction result |
| `GET` | `/api/v1/documents/{id}/financials` | Financial statements |
| `GET` | `/api/v1/documents/{id}/valuation` | Valuation metrics |
| `GET` | `/api/v1/documents/{id}/recommendation` | AI recommendation |
| `POST` | `/api/v1/documents/{id}/ask` | RAG question-answering |
| `POST` | `/api/v1/documents/{id}/review` | Human-in-the-loop review submission |
| `GET` | `/api/v1/dashboard/stats` | Dashboard aggregate stats |
| `GET` | `/api/v1/dashboard/documents` | Paginated document list |
| `GET` | `/api/v1/dashboard/activity` | Activity feed events |
| `GET` | `/api/v1/analytics/summary` | Cross-document analytics |
| `GET` | `/api/v1/analytics/sectors` | Sector distribution |
| `GET` | `/api/v1/analytics/compare` | Cross-document comparison |

---

## 🧪 Development

### Running the Mock Server

```bash
# Start the mock backend on port 9000
bun run mock-server.ts
```

The mock server implements all major API endpoints with realistic data, including:

- **Health check** — `GET /api/v1/health`
- **Document upload** — validates PDF type, 50 MB limit, duplicate detection via filename
- **Job streaming** — SSE endpoint that simulates the full multi-stage pipeline
- **Dashboard** — pre-seeded documents, activity events, aggregate stats
- **Analytics** — sector stats, valuation benchmarks, anomaly patterns, fairness distribution

### Adding a New Page

1. Create a route in `app/` following Next.js App Router conventions
2. Add a domain hook in `lib/hooks/` if API calls are needed
3. Build UI components in `components/`
4. Add translations in `lib/i18n/{id,en}.ts`
5. Update the sidebar navigation in `components/layouts/dashboard-sidebar.tsx`

### Testing

```bash
# Run unit tests
bun test
```

---

## 📚 Learn More

- [System Requirements & Architecture](docs/requirements/system-requirements.md) — Full architectural decisions and rationale
- [Phase 1: Foundation & Document Upload](docs/requirements/phase-1.md) — Scaffolding, design system, API client
- [Phase 2: Extraction Jobs & Real-time Progress](docs/requirements/phase-2.md) — SSE streaming, polling, retry
- [Phase 3: Entity Display & Analysis Dashboard](docs/requirements/phase-3.md) — 11-tab dashboard, charts, HITL
- [Phase 4: Ask Document (RAG) & Polish](docs/requirements/phase-4.md) — Chat, streaming UX, citations
- [OpenAPI Specification](docs/api/openapi.yaml) — Complete API contract
- [Style Guide](http://localhost:3000/styleguide) — Living design system documentation (run locally)

---

## 🤝 Contributing

We welcome contributions! Please see our [contributing guidelines](docs/guide/CONTRIBUTING.md) for details.

### Development Workflow

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/amazing-feature`)
3. Make your changes
4. Run linting (`bun run lint`)
5. Commit your changes (`git commit -m 'feat: add amazing feature'`)
6. Push to the branch (`git push origin feat/amazing-feature`)
7. Open a Pull Request

### Code Style

- **TypeScript** — Strict mode enabled; prefer types over interfaces for object shapes
- **Components** — Use functional components with hooks; no class components
- **Imports** — UI components must not import `@/lib/api/client` directly (enforced by ESLint)
- **CSS** — Use Tailwind utility classes; custom CSS only for complex animations
- **Commits** — Follow [Conventional Commits](https://www.conventionalcommits.org/) format

---

## 🛠 Tech Stack

| Category | Technology | Purpose |
|----------|-----------|---------|
| **Framework** | [Next.js 16](https://nextjs.org) (App Router) | React framework with RSC + BFF proxy |
| **Language** | [TypeScript 5](https://www.typescriptlang.org/) | Type safety across the stack |
| **Runtime** | [Bun](https://bun.sh) | Fast package manager + dev server + test runner |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com) | Utility-first CSS with `@theme` design tokens |
| **Components** | [ShadCN UI](https://ui.shadcn.com/) | Accessible, customizable UI primitives |
| **Server State** | [TanStack Query v5](https://tanstack.com/query) | Async state management, caching, polling |
| **Client State** | [Zustand](https://github.com/pmndrs/zustand) | Lightweight client state with `persist` middleware |
| **Forms** | [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/) | Performant form validation |
| **Charts** | [Recharts](https://recharts.org/) | Composable financial charts |
| **Animations** | [Framer Motion](https://www.framer.com/motion/) | Smooth transitions and micro-interactions |
| **Notifications** | [Sonner](https://sonner.emilkowal.ski/) | Toast notifications |
| **Icons** | [Lucide React](https://lucide.dev/) | Consistent iconography |
| **Markdown** | [React Markdown](https://github.com/remarkjs/react-markdown) + [remark-gfm](https://github.com/remarkjs/remark-gfm) | Safe RAG answer rendering |
| **Linting** | [ESLint](https://eslint.org/) + `eslint-config-next` | Code quality and import rules |

---

## 👥 Maintainers

- **IPO Analysis Team** — [GitHub](https://github.com/ipo-agent-langgraph)

---

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

<div align="center">
  <sub>Built with ❤️ for the Indonesian capital market ecosystem</sub>
</div>
