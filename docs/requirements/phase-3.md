# Phase 3 — Entity Display & Analysis Dashboard — IPO Agent Frontend

## Overview

Phase 3 menampilkan **seluruh entitas hasil ekstraksi** dalam dashboard berbasis tab untuk satu dokumen yang sudah `COMPLETED`: Company Profile, IPO Detail, Financial Information, Affiliate Information, Ownership Structure, dan AI Recommendation — beserta turunannya (Valuation, Scenarios, Anomalies, Evidence, Full Report). Visualisasi memakai Recharts; setiap field menampilkan **source page** untuk auditabilitas, dan disertakan alur **HITL review** opsional.

> **Penting:** Banyak field bersifat `nullable` dan beberapa entity bisa berupa array kosong (ekstraksi tidak lengkap). Setiap tab wajib menangani loading/empty/error. Angka finansial dirender dengan IBM Plex Mono + format `id-ID`.

---

## Goal & Scope

| In Scope | Out of Scope |
|----------|--------------|
| 11 entity display (tabs) + Recharts | Streaming/RAG chat (Phase 4) |
| `SourcePageChip` per field (auditability) | Endpoint halaman penuh (gap, ditunda) |
| Recommendation + Scenarios + Anomalies | Editing field ekstraksi bebas |
| Evidence (grounding + confidence) | — |
| HITL review (`POST /documents/{id}/review`) | — |
| Full report (export-ready view) | — |

---

## Sub-Phases & Deliverables

### 3.1 Document Dashboard Shell

- Route `app/(dashboard)/documents/[id]/page.tsx`.
- Header dokumen: `filename`, `status`, `page_count`, badge status.
- Tab navigation (ShadCN Tabs + Lucide icons): Profil · IPO · Finansial · Valuasi · Kepemilikan · Afiliasi · Rekomendasi · Skenario · Anomali · Evidence · Laporan.
- Gating: tab terkunci bila status ≠ `COMPLETED` (sinkron dengan Phase 2).

**Deliverable:** shell dashboard dengan tab + lazy data fetch per tab.

### 3.2 Company Profile & IPO Detail

- `GET /documents/{id}/result` → `{ company_profile, ipo_detail }` (keduanya nullable).
- Profil: `exec_summary`, `business_pillars.primary/secondary` (chips), `history`.
- IPO: `sector`, `sub_sector`, `shares_offered`, `ownership_sold_pct`, `nominal_price`, `offering_price`, `final_price`, `fairness_flag` (IN_RANGE/BELOW/ABOVE → badge).
- `source_pages` per field → `SourcePageChip`.

**Deliverable:** kartu profil + detail IPO dengan referensi halaman.

### 3.3 Financial Information

- `GET /documents/{id}/financials` → `{ financial_statement[], fund_allocation[] }`.
- Tabel multi-periode (`period_label, revenue, gross_profit, net_profit, dividend, currency`) + chart tren (Recharts `BarChart`/`LineChart`).
- Fund allocation: `purpose, percentage, nominal` → `PieChart` + tabel.
- Semua angka `formatIDR`.

**Deliverable:** tabel + grafik finansial multi-periode dan alokasi dana.

### 3.4 Valuation Metrics

- `GET /documents/{id}/valuation` → `valuation_metric` (nullable).
- Kartu metrik: `per`, `pbv`, `der`, `market_cap` (mono, 2 desimal untuk rasio).
- Tampilkan `calc_inputs` (equity, net_profit, total_debt, shares_outstanding) sebagai konteks read-only + `computed_by`.

> **Catatan:** Angka valuasi **tidak** dihitung ulang di frontend — tampilkan apa adanya dari backend (deterministik via MCP tools).

**Deliverable:** panel valuasi + inputs transparan.

### 3.5 Ownership Structure & Dilution

- `GET /documents/{id}/ownership` → `{ ownership_structure[], dilution_analysis[] }`.
- Toggle `PRE_IPO`/`POST_IPO`; tabel `holder_name, holder_type, share_count, ownership_pct, source_figure`.
- Dilution: per `OwnershipHolderDelta` (`pre_pct → post_pct`, `dilution_pct`) → chart komparatif.

**Deliverable:** visual kepemilikan sebelum/sesudah + analisis dilusi.

### 3.6 Affiliate Information

- `GET /documents/{id}/affiliates` → `affiliate_relation[]`.
- Daftar/relasi: `entity_a`, `entity_b`, `relation_type` (PARENT_SUBSIDIARY/AFFILIATE/JOINT_VENTURE/ASSOCIATE/CONTROLLED_ENTITY → badge), `description`, `source_pages`.

**Deliverable:** peta/daftar relasi afiliasi.

### 3.7 Recommendation, Scenarios, Anomalies

- `GET /documents/{id}/recommendation` → `decision` (SUBSCRIBE/CAUTIOUS/AVOID), `confidence`, `summary`, `reasoning`, `review_status`, `disclaimer`.
- `RecommendationCard`: decision badge (warna sesuai enum), `ConfidenceMeter`, disclaimer wajib tampil.
- `GET /documents/{id}/scenarios` → `scenarios[]` (WORST/MODERATE/BEST) `narrative, key_drivers, basis`.
- `GET /documents/{id}/anomalies` → `anomalies[]` `category, severity (LOW..CRITICAL), description, evidence_ref` → daftar red-flag berwarna severity.

**Deliverable:** kartu rekomendasi + 3 skenario + daftar anomali.

### 3.8 Evidence & Full Report

- `GET /documents/{id}/evidence` → `extraction_evidence[]` `field_ref, claimed_value, grounded (bool), confidence, note` → tabel audital grounding.
- `GET /documents/{id}/report` → kompilasi semua entity untuk tampilan "Laporan Lengkap" (print-friendly).

**Deliverable:** tabel evidence + halaman laporan lengkap.

### 3.9 HITL Review (opsional)

- Form (RHF + Zod) → `POST /documents/{id}/review`: `reviewed_by` (wajib), `status` (APPROVED/OVERRIDDEN, wajib), `decision?`, `reasoning?`.
- Setelah submit, invalidate `["recommendation", id]`; `review_status` berubah ke APPROVED/OVERRIDDEN.

**Deliverable:** analis dapat approve/override rekomendasi.

---

## API Endpoints (Phase 3)

| Method · Path | Hook | Entity |
|---------------|------|--------|
| `GET /documents/{id}/result` | `useExtractionResult` | company_profile, ipo_detail |
| `GET /documents/{id}/financials` | `useFinancials` | financial_statement[], fund_allocation[] |
| `GET /documents/{id}/valuation` | `useValuation` | valuation_metric |
| `GET /documents/{id}/ownership` | `useOwnership` | ownership_structure[], dilution_analysis[] |
| `GET /documents/{id}/affiliates` | `useAffiliates` | affiliate_relation[] |
| `GET /documents/{id}/evidence` | `useEvidence` | extraction_evidence[] |
| `GET /documents/{id}/recommendation` | `useRecommendation` | recommendation |
| `GET /documents/{id}/scenarios` | `useScenarios` | scenarios[] |
| `GET /documents/{id}/anomalies` | `useAnomalies` | anomalies[] |
| `GET /documents/{id}/report` | `useFullReport` | semua entity |
| `POST /documents/{id}/review` | `useSubmitReview` | recommendation (update) |

---

## Entity Display Flow

```mermaid
sequenceDiagram
    actor User
    participant FE as Dashboard
    participant BFF as BFF
    participant API as Backend

    User->>FE: Klik tab (mis. "Finansial")
    FE->>BFF: GET /api/bff/documents/{id}/financials
    BFF->>API: GET + Bearer
    API-->>BFF: { financial_statement[], fund_allocation[] }
    BFF-->>FE: envelope.data
    FE-->>User: Tabel + Recharts (tren + alokasi)
    Note over FE: nullable/empty → EmptyEntity<br/>error → retry inline<br/>angka → formatIDR + mono
```

---

## Data / Schema yang Terlibat (ringkas)

| Entity | Field penting |
|--------|---------------|
| `CompanyProfile` | exec_summary?, business_pillars{primary[],secondary[]}, history?, source_pages |
| `IPODetail` | sector?, shares_offered?, offering_price?, final_price?, fairness_flag? |
| `FinancialStatement` | period_label?, revenue?, gross_profit?, net_profit?, dividend?, currency? |
| `FundAllocation` | purpose?, percentage?, nominal? |
| `ValuationMetric` | per?, pbv?, der?, market_cap?, calc_inputs, computed_by? |
| `OwnershipStructure` | snapshot (PRE/POST_IPO), holder_name?, holder_type?, share_count?, ownership_pct? |
| `OwnershipHolderDelta` | pre_pct?, post_pct?, dilution_pct? |
| `AffiliateRelation` | entity_a?, entity_b?, relation_type?, description? |
| `ExtractionEvidence` | field_ref, grounded, confidence?, note? |
| `RecommendationResponse` | decision?, confidence?, summary?, reasoning?, review_status, disclaimer |
| `ScenarioItem` | kind?(WORST/MODERATE/BEST), narrative?, key_drivers, basis? |
| `AnomalyItem` | category?, severity?, description?, evidence_ref? |

---

## Integration Notes

- **Nullable everywhere:** validasi Zod pakai `.nullable()/.optional()`; UI tidak boleh asumsi field ada.
- **Caching:** dokumen `COMPLETED` bersifat immutable → `staleTime: Infinity` untuk entity (kecuali recommendation yang bisa berubah via HITL).
- **Disclaimer wajib:** selalu tampilkan `disclaimer` pada Recommendation & Full Report (bukan saran investasi tersertifikasi).
- **Source pages:** `source_pages` adalah map field→array halaman; `SourcePageChip` me-render nomor halaman (klik = no-op/tooltip sampai endpoint halaman tersedia — lihat gap di system-requirements).
- **Recharts:** beri warna sesuai design token; tooltip angka `formatIDR`.

---

## Validation / Manual Test Checklist

- [ ] Semua 11 tab memuat data nyata tanpa error.
- [ ] Tab dengan data kosong menampilkan `EmptyEntity` (bukan crash).
- [ ] Angka finansial & valuasi pakai mono + format `id-ID`.
- [ ] `fairness_flag`, `relation_type`, `severity`, `decision` ter-badge dengan warna benar.
- [ ] Ownership toggle PRE/POST_IPO mengubah tabel + chart.
- [ ] Dilution menampilkan `pre→post` dan `dilution_pct`.
- [ ] Recommendation menampilkan disclaimer + confidence meter.
- [ ] Evidence menandai `grounded` true/false + confidence.
- [ ] HITL review submit → `review_status` berubah (APPROVED/OVERRIDDEN).
- [ ] Full report me-render seluruh entity (print-friendly).
- [ ] `SourcePageChip` muncul di field yang punya `source_pages`.
