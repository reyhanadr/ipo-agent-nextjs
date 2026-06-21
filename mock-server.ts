import { randomUUID } from "crypto";

const PORT = 9000;
const API_KEY = "nandskyayubanget";

interface MockJobState {
  id: string;
  document_id: string;
  status: "QUEUED" | "RUNNING" | "COMPLETED" | "FAILED";
  stage: "PARSE" | "EXTRACT_PROFILE" | "EXTRACT_IPO" | "COMPLETED";
  progress: number;
  error?: { code: string; message: string; details?: any } | null;
  filename: string;
}

// Map in-memory untuk menyimpan state pekerjaan ingestion
const activeJobs = new Map<string, MockJobState>();
// Map untuk menyimpan metadata dokumen
const documents = new Map<string, { id: string; filename: string; status: string; page_count: number }>();

// Map to store mock document details for dashboard
const mockDocDetails = new Map<string, {
  sector: string | null;
  decision: "SUBSCRIBE" | "CAUTIOUS" | "AVOID" | null;
  confidence: number | null;
  anomaly_count: number;
  high_severity_count: number;
  processing_seconds: number | null;
  created_at: string;
}>();

const mockActivities: any[] = [];
const dashboardSSEControllers = new Set<any>();

function broadcastDashboardEvent(eventType: string, data: any) {
  const encoder = new TextEncoder();
  const payload = JSON.stringify({ event_type: eventType, data });
  const chunk = encoder.encode(`data: ${payload}\n\n`);
  
  for (const controller of dashboardSSEControllers) {
    try {
      controller.enqueue(chunk);
    } catch {
      dashboardSSEControllers.delete(controller);
    }
  }
}

// Seed initial mock data
if (documents.size === 0) {
  documents.set("770e8400-e29b-41d4-a716-446655440000", {
    id: "770e8400-e29b-41d4-a716-446655440000",
    filename: "Prospectus_Maju_Bersama_Tbk.pdf",
    status: "COMPLETED",
    page_count: 120
  });
  documents.set("770e8400-e29b-41d4-a716-446655440008", {
    id: "770e8400-e29b-41d4-a716-446655440008",
    filename: "Prospectus_Bumi_Indah_Tbk.pdf",
    status: "COMPLETED",
    page_count: 85
  });
  documents.set("770e8400-e29b-41d4-a716-446655440009", {
    id: "770e8400-e29b-41d4-a716-446655440009",
    filename: "Prospectus_Sinar_Kencana_Tbk.pdf",
    status: "FAILED",
    page_count: 150
  });

  mockDocDetails.set("770e8400-e29b-41d4-a716-446655440000", {
    sector: "Teknologi",
    decision: "SUBSCRIBE",
    confidence: 0.85,
    anomaly_count: 3,
    high_severity_count: 1,
    processing_seconds: 55,
    created_at: new Date(Date.now() - 3600000).toISOString()
  });

  mockDocDetails.set("770e8400-e29b-41d4-a716-446655440008", {
    sector: "Energi",
    decision: "CAUTIOUS",
    confidence: 0.72,
    anomaly_count: 5,
    high_severity_count: 0,
    processing_seconds: 40,
    created_at: new Date(Date.now() - 7200000).toISOString()
  });

  mockDocDetails.set("770e8400-e29b-41d4-a716-446655440009", {
    sector: "Konsumer",
    decision: "AVOID",
    confidence: 0.45,
    anomaly_count: 1,
    high_severity_count: 1,
    processing_seconds: 120,
    created_at: new Date(Date.now() - 86400000).toISOString()
  });

  mockActivities.push(
    {
      event_type: "JOB_COMPLETED",
      document_id: "770e8400-e29b-41d4-a716-446655440000",
      job_id: "880e8400-e29b-41d4-a716-446655440001",
      filename: "Prospectus_Maju_Bersama_Tbk.pdf",
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      details: {
        decision: "SUBSCRIBE",
        confidence: 0.85
      }
    },
    {
      event_type: "JOB_FAILED",
      document_id: "770e8400-e29b-41d4-a716-446655440009",
      job_id: "880e8400-e29b-41d4-a716-446655440099",
      filename: "Prospectus_Sinar_Kencana_Tbk.pdf",
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      details: {
        error_code: "LLMTimeoutError",
        error_message: "LLM inference timed out setelah 120 detik."
      }
    },
    {
      event_type: "DOCUMENT_UPLOADED",
      document_id: "770e8400-e29b-41d4-a716-446655440000",
      filename: "Prospectus_Maju_Bersama_Tbk.pdf",
      timestamp: new Date(Date.now() - 3605000).toISOString(),
      details: {
        file_size_bytes: 12500000
      }
    }
  );
}

function verifyAuth(req: Request): boolean {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader || authHeader !== `Bearer ${API_KEY}`) {
    return false;
  }
  return true;
}

function errorResponse(code: string, message: string, status = 400): Response {
  return new Response(
    JSON.stringify({
      status: "error",
      data: null,
      error: {
        code,
        message,
        details: {},
      },
      meta: { timestamp: new Date().toISOString(), version: "1.0" },
    }),
    {
      status,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    }
  );
}

function successResponse(data: any, status = 200): Response {
  return new Response(
    JSON.stringify({
      status: "success",
      data,
      meta: { timestamp: new Date().toISOString(), version: "1.0" },
    }),
    {
      status,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    }
  );
}

const server = Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);
    const path = url.pathname;

    // Handle preflight requests
    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
          "Access-Control-Allow-Headers": "Authorization, Content-Type, Accept",
        },
      });
    }

    // Verify Bearer Key
    if (!verifyAuth(req)) {
      return errorResponse("UnauthenticatedError", "Missing or invalid API key.", 401);
    }

    // 1. GET /api/v1/health
    if (path === "/api/v1/health" && req.method === "GET") {
      return successResponse({ database: "connected" });
    }

    // 2. POST /api/v1/documents
    if (path === "/api/v1/documents" && req.method === "POST") {
      try {
        const formData = await req.formData();
        const file = formData.get("file");

        if (!file || !(file instanceof File)) {
          return errorResponse("ValidationError", "Form data must contain a valid file field.", 400);
        }

        const filename = file.name;
        const size = file.size;

        console.log(`[Mock Server] Received upload request: ${filename} (${size} bytes)`);

        // Validasi format PDF
        if (!filename.toLowerCase().endsWith(".pdf")) {
          return errorResponse("UnsupportedMediaType", "Only PDF files are supported.", 415);
        }

        // Validasi ukuran berkas (> 50 MB)
        if (size > 50 * 1024 * 1024) {
          return errorResponse("PayloadTooLarge", "File size exceeds the 50 MB limit.", 413);
        }

        // Simulasi pemeriksaan idempotensi untuk berkas duplikat
        if (filename.toLowerCase().includes("duplicate")) {
          console.log(`[Mock Server] Idempotency triggered for duplicate file.`);
          const docId = "770e8400-e29b-41d4-a716-446655440000";
          const jobId = "880e8400-e29b-41d4-a716-446655440001";
          
          documents.set(docId, {
            id: docId,
            filename,
            status: "COMPLETED",
            page_count: 120,
          });

          activeJobs.set(jobId, {
            id: jobId,
            document_id: docId,
            status: "COMPLETED",
            stage: "COMPLETED",
            progress: 100,
            error: null,
            filename,
          });

          return successResponse({
            document_id: docId,
            job_id: jobId,
            status: "COMPLETED",
            message: "Duplicate file detected. Existing document analysis returned.",
          }, 202);
        }

        // Upload baru
        const docId = randomUUID();
        const jobId = randomUUID();

        documents.set(docId, {
          id: docId,
          filename,
          status: "QUEUED",
          page_count: 245,
        });

        activeJobs.set(jobId, {
          id: jobId,
          document_id: docId,
          status: "QUEUED",
          stage: "PARSE",
          progress: 0,
          error: null,
          filename,
        });

        // Seed dashboard details
        mockDocDetails.set(docId, {
          sector: "Teknologi",
          decision: null,
          confidence: null,
          anomaly_count: 0,
          high_severity_count: 0,
          processing_seconds: null,
          created_at: new Date().toISOString()
        });

        // Broadcast upload event
        const uploadEv = {
          id: randomUUID(),
          event_type: "DOCUMENT_UPLOADED" as const,
          document_id: docId,
          job_id: jobId,
          filename,
          timestamp: new Date().toISOString(),
          details: {
            file_size_bytes: size
          }
        };
        mockActivities.unshift(uploadEv);
        broadcastDashboardEvent("document_uploaded", uploadEv);

        const createEv = {
          id: randomUUID(),
          event_type: "JOB_CREATED" as const,
          document_id: docId,
          job_id: jobId,
          filename,
          timestamp: new Date().toISOString(),
          details: {
            stage: "PARSE" as const,
            progress: 0
          }
        };
        mockActivities.unshift(createEv);
        broadcastDashboardEvent("job_created", createEv);

        return successResponse({
          document_id: docId,
          job_id: jobId,
          status: "QUEUED",
          message: "File uploaded successfully. Ingestion pipeline started.",
        }, 202);
      } catch (err) {
        console.error("[Mock Server] UploadError:", err);
        return errorResponse("UploadError", `Gagal memproses unggahan file: ${String(err)}`, 500);
      }
    }

    // 3. GET /api/v1/documents/{id}
    if (path.startsWith("/api/v1/documents/") && path.split("/").length === 5 && req.method === "GET") {
      const parts = path.split("/");
      const id = parts[parts.length - 1];
      const doc = documents.get(id);

      if (!doc) {
        return errorResponse("NotFoundError", "Document not found.", 404);
      }

      // Selaraskan status dokumen dengan status job saat ini
      let activeJob: MockJobState | undefined;
      for (const job of activeJobs.values()) {
        if (job.document_id === id) {
          activeJob = job;
        }
      }

      const currentStatus = activeJob 
        ? (activeJob.status === "RUNNING" ? (activeJob.stage === "PARSE" ? "PARSING" : "PROCESSING") : activeJob.status)
        : doc.status;

      return successResponse({
        id,
        filename: doc.filename,
        mime_type: "application/pdf",
        status: currentStatus,
        storage_path: `tmp/${id}.pdf`,
        file_hash: "sha256-mockedhashvalue",
        page_count: doc.page_count,
        created_at: new Date(Date.now() - 3600000).toISOString(),
        updated_at: new Date().toISOString(),
      });
    }

    // POST /api/v1/documents/{id}/ask
    if (path.startsWith("/api/v1/documents/") && path.endsWith("/ask") && req.method === "POST") {
      const parts = path.split("/");
      const docId = parts[parts.length - 2];
      const doc = documents.get(docId);

      if (!doc) {
        return errorResponse("NotFoundError", "Document not found.", 404);
      }

      try {
        const body = await req.json();
        const question = body?.question;

        if (!question || typeof question !== "string" || question.length < 3 || question.length > 1000) {
          return errorResponse("ValidationError", "Question must be between 3 and 1000 characters.", 400);
        }

        console.log(`[Mock Server] Received question for document ${docId}: "${question}"`);

        // Generate response based on some simple mock logic or general template
        let answer = "";
        const lowerQuestion = question.toLowerCase();

        if (lowerQuestion.includes("saham") || lowerQuestion.includes("ditawarkan") || lowerQuestion.includes("shares")) {
          answer = `Berdasarkan prospektus **${doc.filename}**, jumlah saham yang ditawarkan dalam Penawaran Umum Perdana ini adalah sebanyak **1.500.000.000 (satu miliar lima ratus juta) saham baru**. Jumlah tersebut setara dengan **20,0% (dua puluh persen)** dari total modal yang ditempatkan dan disetor penuh setelah terlaksananya IPO.`;
        } else if (lowerQuestion.includes("sektor") || lowerQuestion.includes("industri") || lowerQuestion.includes("bidang")) {
          answer = `Perusahaan **${doc.filename.replace(".pdf", "")}** menjalankan bisnis utamanya di bidang **Sektor Teknologi** dengan klasifikasi sub-sektor **Aplikasi & Jasa Internet**. Perseroan memiliki pilar bisnis utama berupa pengembangan platform enterprise, jasa integrasi system digital, serta penyediaan infrastruktur cloud terpadu.`;
        } else if (lowerQuestion.includes("dana") || lowerQuestion.includes("alokasi") || lowerQuestion.includes("penggunaan")) {
          answer = `Rencana penggunaan seluruh dana bersih yang diperoleh dari hasil Penawaran Umum Perdana Saham ini setelah dikurangi biaya emisi adalah:\n\n1. **Sekitar 60,0%** dialokasikan untuk membiayai belanja modal belanja ekspansi fisik, terutama pembangunan pusat data (data center) tier-3.\n2. **Sekitar 30,0%** akan dialokasikan untuk riset & pengembangan produk kecerdasan buatan (*AI-powered solutions*).\n3. **Sisanya (10,0%)** akan dimanfaatkan untuk penambahan modal kerja operasional Perseroan.`;
        } else {
          answer = `Terima kasih atas pertanyaan Anda tentang prospektus **${doc.filename}**. Melalui hasil ekstraksi kami, Perseroan menunjukkan struktur pertumbuhan pendapatan yang kuat di sektor teknologi, diimbangi dengan risiko-risiko fundamental seperti fluktuasi pasar dan ketergantungan pada vendor pihak ketiga.\n\nApakah ada detail spesifik lain yang ingin Anda gali lebih dalam, seperti rincian evaluasi metrics (PER/PBV), pemegang saham mayoritas, atau transaksi afiliasi?`;
        }

        const citations = [
          {
            source: doc.filename,
            page: 12,
            content_snippet: `Perseroan menawarkan sejumlah sebanyak-banyaknya 1.500.000.000 saham baru kepada masyarakat dengan nilai nominal Rp100 per saham.`,
          },
          {
            source: doc.filename,
            page: 45,
            content_snippet: `Seluruh dana yang diperoleh dari hasil Penawaran Umum Perdana Saham ini, setelah dikurangi biaya-biaya emisi, akan digunakan sekitar 60% untuk belanja modal pembangunan pusat data baru.`,
          }
        ];

        return successResponse({
          answer,
          citations,
        });
      } catch (err) {
        console.error("[Mock Server] AskError:", err);
        return errorResponse("AskError", `Gagal memproses pertanyaan: ${String(err)}`, 500);
      }
    }

    // 4. GET /api/v1/jobs/{id}
    if (path.startsWith("/api/v1/jobs/") && path.split("/").length === 5 && req.method === "GET") {
      const parts = path.split("/");
      const jobId = parts[parts.length - 1];
      const job = activeJobs.get(jobId);

      if (!job) {
        return errorResponse("NotFoundError", "Job not found.", 404);
      }

      return successResponse({
        id: job.id,
        document_id: job.document_id,
        status: job.status,
        stage: job.stage,
        progress: job.progress,
        error: job.error,
        created_at: new Date(Date.now() - 60000).toISOString(),
        updated_at: new Date().toISOString(),
      });
    }

    // 5. GET /api/v1/jobs/{id}/stream (SSE stream)
    if (path.startsWith("/api/v1/jobs/") && path.endsWith("/stream") && req.method === "GET") {
      const parts = path.split("/");
      const jobId = parts[parts.length - 2];
      const job = activeJobs.get(jobId);

      if (!job) {
        return errorResponse("NotFoundError", "Job not found.", 404);
      }

      console.log(`[Mock Server] Client connected to SSE stream for Job ID: ${jobId}`);

      const encoder = new TextEncoder();
      
      const stream = new ReadableStream({
        async start(controller) {
          const pushEvent = (status: any, stage: any, progress: number, error: any = null) => {
            job.status = status;
            job.stage = stage;
            job.progress = progress;
            job.error = error;
            
            // Sync status ke dokumen parent
            const doc = documents.get(job.document_id);
            if (doc) {
              doc.status = status === "RUNNING" ? (stage === "PARSE" ? "PARSING" : "PROCESSING") : status;
            }

            // Sync status ke mockDocDetails
            const details = mockDocDetails.get(job.document_id);
            if (details) {
              details.created_at = new Date().toISOString();
              if (status === "COMPLETED") {
                details.sector = "Teknologi";
                details.decision = "SUBSCRIBE";
                details.confidence = 0.88;
                details.anomaly_count = 2;
                details.high_severity_count = 0;
                details.processing_seconds = 45;
              } else if (status === "FAILED") {
                details.decision = null;
                details.confidence = null;
                details.anomaly_count = 0;
                details.high_severity_count = 0;
                details.processing_seconds = 80;
              }
            }

            // Broadcast to dashboard SSE
            let dashboardEvType = "PROGRESS_UPDATE";
            if (status === "QUEUED") dashboardEvType = "JOB_CREATED";
            else if (status === "RUNNING" && progress === 20) dashboardEvType = "JOB_STARTED";
            else if (status === "COMPLETED") dashboardEvType = "JOB_COMPLETED";
            else if (status === "FAILED") dashboardEvType = "JOB_FAILED";

            const dashboardActivityEvent = {
              id: randomUUID(),
              event_type: dashboardEvType,
              document_id: job.document_id,
              job_id: jobId,
              filename: job.filename,
              timestamp: new Date().toISOString(),
              details: {
                stage,
                progress,
                error_code: error?.code,
                error_message: error?.message,
                decision: status === "COMPLETED" ? "SUBSCRIBE" : undefined,
                confidence: status === "COMPLETED" ? 0.88 : undefined
              }
            };

            if (status !== "RUNNING" || progress === 20 || progress === 90) {
              mockActivities.unshift(dashboardActivityEvent);
            }
            
            broadcastDashboardEvent(dashboardEvType.toLowerCase(), dashboardActivityEvent);

            // Broadcast updated stats
            const totalDocs = documents.size;
            let doneCount = 0;
            let failedCount = 0;
            let processingCount = 0;
            let buyCount = 0;
            
            for (const d of documents.values()) {
              if (d.status === "COMPLETED") doneCount++;
              else if (d.status === "FAILED") failedCount++;
              else processingCount++;
            }
            for (const det of mockDocDetails.values()) {
              if (det.decision === "SUBSCRIBE") buyCount++;
            }

            broadcastDashboardEvent("stats", {
              total_documents: totalDocs,
              done_count: doneCount,
              failed_count: failedCount,
              processing_count: processingCount,
              failure_rate_pct: totalDocs > 0 ? (failedCount / totalDocs) * 100 : 0,
              avg_processing_seconds: 45,
              buy_count: buyCount,
              no_buy_count: doneCount - buyCount,
              avg_confidence: 0.85,
              last_refreshed: new Date().toISOString()
            });

            const payload = JSON.stringify({
              job_id: jobId,
              status,
              stage,
              progress,
              error,
            });

            try {
              controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
            } catch (e) {
              console.log("[Mock Server] Gagal melakukan enqueue event stream (stream kemungkinan di-abort oleh client).");
            }
          };

          // Jika job sudah selesai (misal duplicate)
          if (job.status === "COMPLETED") {
            pushEvent("COMPLETED", "COMPLETED", 100);
            controller.close();
            return;
          }

          // Jika job sudah gagal
          if (job.status === "FAILED") {
            pushEvent("FAILED", "EXTRACT_IPO", 50, job.error || {
              code: "LLMTimeoutError",
              message: "Job failed previously.",
            });
            controller.close();
            return;
          }

          // Progress Simulation
          pushEvent("QUEUED", "PARSE", 0);
          
          const steps = [
            { status: "RUNNING" as const, stage: "PARSE" as const, progress: 20, delay: 1200 },
            { status: "RUNNING" as const, stage: "EXTRACT_PROFILE" as const, progress: 45, delay: 1200 },
            { status: "RUNNING" as const, stage: "EXTRACT_IPO" as const, progress: 60, delay: 1200 },
            { status: "RUNNING" as const, stage: "EXTRACT_IPO" as const, progress: 75, delay: 1200 },
            { status: "RUNNING" as const, stage: "EXTRACT_IPO" as const, progress: 90, delay: 1200 },
          ];

          for (const step of steps) {
            await new Promise((resolve) => setTimeout(resolve, step.delay));
            try {
              pushEvent(step.status, step.stage, step.progress);
            } catch (e) {
              return; // Stream ditutup
            }
          }

          // Simulasi kegagalan jika nama berkas mengandung kata "fail"
          if (job.filename.toLowerCase().includes("fail")) {
            await new Promise((resolve) => setTimeout(resolve, 1500));
            try {
              pushEvent("FAILED", "EXTRACT_IPO", 80, {
                code: "LLMTimeoutError",
                message: "LLM inference timed out setelah 120 detik. Gagal menghubungi Valuation Agent.",
                details: { retry_count: 3 },
              });
              controller.close();
            } catch (e) {}
            return;
          }

          // Tahapan selesai sukses
          await new Promise((resolve) => setTimeout(resolve, 1500));
          try {
            pushEvent("COMPLETED", "COMPLETED", 100);
            controller.close();
          } catch (e) {}
        },
        cancel() {
          console.log(`[Mock Server] Stream cancelled oleh client untuk Job ID: ${jobId}`);
        },
      });

      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-store, no-cache, must-revalidate",
          "Connection": "keep-alive",
          "Access-Control-Allow-Origin": "*",
        },
      });
    }

    // 6. POST /api/v1/jobs/{id}/retry
    if (path.startsWith("/api/v1/jobs/") && path.endsWith("/retry") && req.method === "POST") {
      const parts = path.split("/");
      const jobId = parts[parts.length - 2];
      const oldJob = activeJobs.get(jobId);

      if (!oldJob) {
        return errorResponse("NotFoundError", "Job not found.", 404);
      }

      const newJobId = randomUUID();
      const docId = oldJob.document_id;
      
      // Bersihkan indikasi fail agar retry berhasil
      const cleanFilename = oldJob.filename.replace(/fail/gi, "fixed");

      const newJob: MockJobState = {
        id: newJobId,
        document_id: docId,
        status: "QUEUED",
        stage: "PARSE",
        progress: 0,
        error: null,
        filename: cleanFilename,
      };

      activeJobs.set(newJobId, newJob);

      // Perbarui metadata dokumen
      const doc = documents.get(docId);
      if (doc) {
        doc.status = "QUEUED";
        doc.filename = cleanFilename;
      }

      console.log(`[Mock Server] Job retry accepted. Old Job ID: ${jobId} -> New Job ID: ${newJobId}`);

      return successResponse({
        document_id: docId,
        job_id: newJobId,
        status: "QUEUED",
        message: "Retry initiated. Ingestion pipeline restarted.",
      }, 202);
    }

    // 7. POST /api/v1/documents/{id}/retry
    if (path.startsWith("/api/v1/documents/") && path.endsWith("/retry") && req.method === "POST") {
      const parts = path.split("/");
      const docId = parts[parts.length - 2];
      const doc = documents.get(docId);

      if (!doc) {
        return errorResponse("NotFoundError", "Document not found.", 404);
      }

      const newJobId = randomUUID();
      const cleanFilename = doc.filename.replace(/fail/gi, "fixed");

      const newJob: MockJobState = {
        id: newJobId,
        document_id: docId,
        status: "QUEUED",
        stage: "PARSE",
        progress: 0,
        error: null,
        filename: cleanFilename,
      };

      activeJobs.set(newJobId, newJob);
      doc.status = "QUEUED";
      doc.filename = cleanFilename;

      console.log(`[Mock Server] Document retry accepted. Doc ID: ${docId} -> New Job ID: ${newJobId}`);

      return successResponse({
        document_id: docId,
        job_id: newJobId,
        status: "QUEUED",
        message: "Retry initiated. Ingestion pipeline restarted.",
      }, 202);
    }

    // --- PHASE 6 ANALYTICS MOCK ENDPOINTS ---

    // Valuation seed helper
    const docValuations: Record<string, { per: number; pbv: number; der: number; market_cap: number }> = {
      "770e8400-e29b-41d4-a716-446655440000": { per: 14.4, pbv: 2.1, der: 45.0, market_cap: 12.5e12 },
      "770e8400-e29b-41d4-a716-446655440008": { per: 9.8, pbv: 1.5, der: 120.0, market_cap: 8.2e12 },
    };
    const getValuation = (id: string) => {
      return docValuations[id] || { per: 12.0, pbv: 1.8, der: 60.0, market_cap: 5.0e12 };
    };

    const getCompletedDocs = () => {
      return Array.from(documents.values())
        .filter((d) => d.status === "COMPLETED")
        .map((d) => {
          const details = mockDocDetails.get(d.id);
          return {
            id: d.id,
            filename: d.filename,
            sector: details?.sector || "Lainnya",
            decision: details?.decision,
            confidence: details?.confidence,
            anomaly_count: details?.anomaly_count ?? 0,
            high_severity_count: details?.high_severity_count ?? 0,
            processing_seconds: details?.processing_seconds ?? 0,
            created_at: details?.created_at || new Date().toISOString(),
          };
        });
    };

    // 1. GET /api/v1/analytics/summary
    if (path === "/api/v1/analytics/summary" && req.method === "GET") {
      const completed = getCompletedDocs();
      const total = documents.size;
      const failed = Array.from(documents.values()).filter((d) => d.status === "FAILED").length;

      const validPers = completed.map((d) => getValuation(d.id).per).filter((v) => v > 0);
      const validPbvs = completed.map((d) => getValuation(d.id).pbv).filter((v) => v > 0);

      const avgPer = validPers.length > 0 ? validPers.reduce((a, b) => a + b, 0) / validPers.length : null;
      const avgPbv = validPbvs.length > 0 ? validPbvs.reduce((a, b) => a + b, 0) / validPbvs.length : null;
      const avgConfidence = completed.length > 0 ? completed.reduce((a, b) => a + (b.confidence || 0), 0) / completed.length : null;

      const buyCount = completed.filter((d) => d.decision === "SUBSCRIBE").length;
      const noBuyCount = completed.filter((d) => d.decision === "AVOID" || d.decision === "CAUTIOUS").length;

      return successResponse({
        avg_per: avgPer,
        avg_pbv: avgPbv,
        avg_confidence: avgConfidence,
        total_documents: total,
        buy_count: buyCount,
        no_buy_count: noBuyCount,
        most_common_anomaly: "RELATED_PARTY",
        top_sectors: Array.from(new Set(completed.map((d) => d.sector))),
        failure_rate_pct: total > 0 ? (failed / total) * 100 : 0,
      });
    }

    // 2. GET /api/v1/analytics/sectors
    if (path === "/api/v1/analytics/sectors" && req.method === "GET") {
      const minCount = Number(url.searchParams.get("min_count") || "2");
      const completed = getCompletedDocs();
      
      const sectorCounts: Record<string, { count: number; pers: number[]; pbvs: number[]; confidences: number[] }> = {};
      
      // Seed with some default sectors so we have content
      const seedSectors = ["Teknologi", "Energi", "Konsumer", "Infrastruktur", "Finansial"];
      seedSectors.forEach((s) => {
        sectorCounts[s] = { count: 1, pers: [12], pbvs: [1.5], confidences: [0.8] };
      });

      completed.forEach((d) => {
        const s = d.sector;
        const v = getValuation(d.id);
        if (!sectorCounts[s]) {
          sectorCounts[s] = { count: 0, pers: [], pbvs: [], confidences: [] };
        }
        sectorCounts[s].count += 1;
        if (v.per) sectorCounts[s].pers.push(v.per);
        if (v.pbv) sectorCounts[s].pbvs.push(v.pbv);
        if (d.confidence) sectorCounts[s].confidences.push(d.confidence);
      });

      const sectors = Object.entries(sectorCounts)
        .map(([sector, data]) => {
          const avgPer = data.pers.length > 0 ? data.pers.reduce((a, b) => a + b, 0) / data.pers.length : null;
          const avgPbv = data.pbvs.length > 0 ? data.pbvs.reduce((a, b) => a + b, 0) / data.pbvs.length : null;
          const avgConfidence = data.confidences.length > 0 ? data.confidences.reduce((a, b) => a + b, 0) / data.confidences.length : null;

          return {
            sector,
            count: data.count,
            avg_per: avgPer,
            avg_pbv: avgPbv,
            avg_confidence: avgConfidence,
          };
        })
        .filter((s) => s.count >= minCount);

      return successResponse({ sectors });
    }

    // 3. GET /api/v1/analytics/valuation-benchmarks
    if (path === "/api/v1/analytics/valuation-benchmarks" && req.method === "GET") {
      const completed = getCompletedDocs();
      return successResponse({
        per: {
          min: 5.4,
          p25: 10.2,
          p50: 14.4,
          p75: 22.1,
          max: 38.5,
          avg: 16.8,
        },
        pbv: {
          min: 0.8,
          p25: 1.4,
          p50: 2.1,
          p75: 3.5,
          max: 6.2,
          avg: 2.3,
        },
        der: {
          min: 15.0,
          p25: 35.0,
          p50: 60.0,
          p75: 110.0,
          max: 220.0,
          avg: 82.5,
        },
        sample_size: completed.length + 8,
      });
    }

    // 4. GET /api/v1/analytics/anomaly-patterns
    if (path === "/api/v1/analytics/anomaly-patterns" && req.method === "GET") {
      const completed = getCompletedDocs();
      const totalAnomalies = completed.reduce((acc, d) => acc + d.anomaly_count, 0) + 12;
      const highSeverityCount = completed.filter((d) => d.high_severity_count > 0).length + 2;

      return successResponse({
        total_anomalies: totalAnomalies,
        by_category: [
          { category: "FINANCIAL_DISCREPANCY", count: completed.filter(d => d.id === "770e8400-e29b-41d4-a716-446655440000").length * 2 + 3 },
          { category: "RELATED_PARTY", count: completed.length * 2 + 4 },
          { category: "VALUATION_ANOMALY", count: 2 },
          { category: "GOVERNANCE_RISK", count: 3 },
          { category: "DATA_INCONSISTENCY", count: 1 },
        ],
        documents_with_high_severity: highSeverityCount,
      });
    }

    // 5. GET /api/v1/analytics/timeline
    if (path === "/api/v1/analytics/timeline" && req.method === "GET") {
      const interval = url.searchParams.get("interval") || "month";
      const from = url.searchParams.get("from");
      const to = url.searchParams.get("to");
      const completed = getCompletedDocs();

      let series: any[] = [];
      if (interval === "day") {
        series = [
          { period: "2026-06-15", count: 1 },
          { period: "2026-06-16", count: 0 },
          { period: "2026-06-17", count: 2 },
          { period: "2026-06-18", count: 1 },
          { period: "2026-06-19", count: 3 },
          { period: "2026-06-20", count: completed.length },
        ];
      } else if (interval === "week") {
        series = [
          { period: "2026-W22", count: 2 },
          { period: "2026-W23", count: 3 },
          { period: "2026-W24", count: 4 },
          { period: "2026-W25", count: completed.length + 1 },
        ];
      } else {
        series = [
          { period: "2026-01", count: 2 },
          { period: "2026-02", count: 4 },
          { period: "2026-03", count: 3 },
          { period: "2026-04", count: 6 },
          { period: "2026-05", count: 8 },
          { period: "2026-06", count: completed.length + 5 },
        ];
      }

      if (from) {
        series = series.filter((s) => s.period >= from);
      }
      if (to) {
        series = series.filter((s) => s.period <= to);
      }

      return successResponse({
        interval,
        series,
      });
    }

    // 6. GET /api/v1/analytics/fairness
    if (path === "/api/v1/analytics/fairness" && req.method === "GET") {
      let inRange = 4;
      let below = 2;
      let above = 1;

      return successResponse({
        total_with_data: inRange + below + above,
        distribution: {
          IN_RANGE: inRange,
          BELOW: below,
          ABOVE: above,
        },
      });
    }

    // 7. GET /api/v1/analytics/compare
    if (path === "/api/v1/analytics/compare" && req.method === "GET") {
      const idsParam = url.searchParams.get("ids") || "";
      const ids = idsParam.split(",").filter(Boolean);

      if (ids.length < 2 || ids.length > 5) {
        return errorResponse("ValidationError", "Comparison requires between 2 and 5 document IDs.", 400);
      }

      const compareDocs = ids.map((id) => {
        const doc = documents.get(id);
        const details = mockDocDetails.get(id);
        const val = getValuation(id);

        return {
          document_id: id,
          filename: doc?.filename || `Document_${id.slice(0, 8)}.pdf`,
          per: val.per,
          pbv: val.pbv,
          der: val.der,
          market_cap: val.market_cap,
          decision: details?.decision || "SUBSCRIBE",
          confidence: details?.confidence || 0.8,
          anomaly_count: details?.anomaly_count ?? 0,
          sector: details?.sector || "Teknologi",
        };
      });

      return successResponse({
        documents: compareDocs,
        comparison_dimensions: ["sector", "per", "pbv", "der", "market_cap", "decision", "confidence", "anomaly_count"],
      });
    }

    // --- PHASE 3 MOCK ENDPOINTS ---

    // Map to store HITL reviews in memory: docId -> review details
    const documentReviews = new Map<string, {
      reviewed_by: string;
      status: "APPROVED" | "OVERRIDDEN";
      decision?: "SUBSCRIBE" | "CAUTIOUS" | "AVOID";
      reasoning?: string;
      created_at: string;
    }>();

    // Helper to get recommendation merged with user review if available
    const getRecommendationData = (docId: string) => {
      const review = documentReviews.get(docId);
      return {
        id: "ff0e8400-e29b-41d4-a716-446655440040",
        document_id: docId,
        summary: "PT Maju Bersama Tbk menunjukkan fundamental yang kuat dengan pertumbuhan pendapatan 38.9% YoY dan profitabilitas yang sehat. Valuasi pada PER 14.44x berada dalam rentang wajar dibandingkan peers sektor teknologi.",
        decision: review ? (review.decision || "SUBSCRIBE") : "SUBSCRIBE",
        reasoning: review ? (review.reasoning || "") : "Perusahaan memiliki track record pertumbuhan yang konsisten, posisi pasar yang defensif di sektor enterprise SaaS, dan penggunaan dana IPO yang jelas untuk ekspansi. Risiko utama adalah ketergantungan pada beberapa klien besar.",
        confidence: 0.82,
        reviewed_by: review ? review.reviewed_by : null,
        review_status: review ? review.status : "PENDING",
        created_at: review ? review.created_at : "2026-06-16T10:00:00Z",
        disclaimer: "Laporan ini merupakan decision-support tool dan bukan merupakan saran investasi tersertifikasi.",
      };
    };

    // 8. GET /api/v1/documents/{id}/result
    if (path.startsWith("/api/v1/documents/") && path.endsWith("/result") && req.method === "GET") {
      const parts = path.split("/");
      const docId = parts[parts.length - 2];
      const doc = documents.get(docId);

      if (!doc) {
        return errorResponse("NotFoundError", "Document not found.", 404);
      }

      return successResponse({
        company_profile: {
          id: "770e8400-e29b-41d4-a716-446655440002",
          document_id: docId,
          exec_summary: "PT Maju Bersama Tbk adalah perusahaan teknologi terkemuka di Indonesia yang berspesialisasi dalam solusi SaaS perusahaan untuk manajemen logistik dan rantai pasok. Didirikan pada tahun 2015, perusahaan telah berkembang untuk melayani lebih dari 500 klien korporasi di seluruh Asia Tenggara.",
          business_pillars: {
            primary: [
              "Platform SaaS Enterprise",
              "Solusi Manajemen Logistik",
              "Analitik Rantai Pasok"
            ],
            secondary: [
              "Optimasi Rute Berbasis AI",
              "Pelacakan Armada IoT",
              "Otomasi Pergudangan"
            ]
          },
          history: "Didirikan pada tahun 2015 oleh tim mantan insinyur Gojek dan Tokopedia. Mengamankan pendanaan Seri A sebesar $5 juta pada tahun 2017, Seri B sebesar $20 juta pada tahun 2019, dan Seri C sebesar $50 juta pada tahun 2022 dipimpin oleh Sequoia Capital India.",
          source_pages: {
            exec_summary: [12, 13, 14],
            business_pillars: [25, 26, 27, 28],
            history: [8, 9, 10]
          },
          created_at: "2026-06-15T10:33:00Z"
        },
        ipo_detail: {
          id: "880e8400-e29b-41d4-a716-446655440003",
          document_id: docId,
          sector: "Teknologi",
          sub_sector: "SaaS Enterprise / Logistik",
          shares_offered: 1500000000,
          ownership_sold_pct: 25.0,
          fairness_flag: "IN_RANGE",
          nominal_price: 100.0,
          offering_price: 850.0,
          final_price: 975.0,
          source_pages: {
            sector: [45],
            shares_offered: [52, 53],
            offering_price: [60, 61, 62]
          },
          created_at: "2026-06-15T10:34:00Z"
        }
      });
    }

    // 9. GET /api/v1/documents/{id}/financials
    if (path.startsWith("/api/v1/documents/") && path.endsWith("/financials") && req.method === "GET") {
      const parts = path.split("/");
      const docId = parts[parts.length - 2];
      const doc = documents.get(docId);

      if (!doc) {
        return errorResponse("NotFoundError", "Document not found.", 404);
      }

      return successResponse({
        financial_statement: [
          {
            id: "990e8400-e29b-41d4-a716-446655440004",
            document_id: docId,
            period_label: "FY 2024",
            revenue: 2500000000000,
            gross_profit: 1200000000000,
            net_profit: 450000000000,
            dividend: 50000000000,
            currency: "IDR",
            source_pages: {
              revenue: [72, 73],
              net_profit: [75, 76]
            },
            created_at: "2026-06-15T10:34:00Z"
          },
          {
            id: "990e8400-e29b-41d4-a716-446655440005",
            document_id: docId,
            period_label: "FY 2023",
            revenue: 1800000000000,
            gross_profit: 850000000000,
            net_profit: 320000000000,
            dividend: 35000000000,
            currency: "IDR",
            source_pages: {
              revenue: [70, 71],
              net_profit: [74]
            },
            created_at: "2026-06-15T10:34:00Z"
          },
          {
            id: "990e8400-e29b-41d4-a716-446655440006",
            document_id: docId,
            period_label: "FY 2022",
            revenue: 1200000000000,
            gross_profit: 550000000000,
            net_profit: 180000000000,
            dividend: 0,
            currency: "IDR",
            source_pages: {
              revenue: [68],
              net_profit: [70]
            },
            created_at: "2026-06-15T10:34:00Z"
          }
        ],
        fund_allocation: [
          {
            id: "aa0e8400-e29b-41d4-a716-446655440006",
            document_id: docId,
            purpose: "Modal kerja (working capital)",
            percentage: 45.0,
            nominal: 585000000000,
            source_pages: {
              purpose: [82]
            },
            created_at: "2026-06-15T10:34:30Z"
          },
          {
            id: "aa0e8400-e29b-41d4-a716-446655440007",
            document_id: docId,
            purpose: "Ekspansi infrastruktur teknologi",
            percentage: 35.0,
            nominal: 455000000000,
            source_pages: {
              purpose: [83]
            },
            created_at: "2026-06-15T10:34:30Z"
          },
          {
            id: "aa0e8400-e29b-41d4-a716-446655440008",
            document_id: docId,
            purpose: "Pembayaran utang",
            percentage: 20.0,
            nominal: 260000000000,
            source_pages: {
              purpose: [84]
            },
            created_at: "2026-06-15T10:34:30Z"
          }
        ]
      });
    }

    // 10. GET /api/v1/documents/{id}/valuation
    if (path.startsWith("/api/v1/documents/") && path.endsWith("/valuation") && req.method === "GET") {
      const parts = path.split("/");
      const docId = parts[parts.length - 2];
      const doc = documents.get(docId);

      if (!doc) {
        return errorResponse("NotFoundError", "Document not found.", 404);
      }

      return successResponse({
        valuation_metric: {
          id: "bb0e8400-e29b-41d4-a716-446655440009",
          document_id: docId,
          market_cap: 6500000000000,
          pbv: 3.2,
          per: 14.44,
          der: 0.85,
          calc_inputs: {
            equity: 2031250000000,
            net_profit: 450000000000,
            total_debt: 1726562500000,
            shares_outstanding: 6666666667
          },
          computed_by: "valuation_agent",
          source_pages: {
            per: [75, 95],
            pbv: [95, 96]
          },
          created_at: "2026-06-15T10:35:00Z"
        }
      });
    }

    // 11. GET /api/v1/documents/{id}/ownership
    if (path.startsWith("/api/v1/documents/") && path.endsWith("/ownership") && req.method === "GET") {
      const parts = path.split("/");
      const docId = parts[parts.length - 2];
      const doc = documents.get(docId);

      if (!doc) {
        return errorResponse("NotFoundError", "Document not found.", 404);
      }

      return successResponse({
        ownership_structure: [
          {
            id: "cc0e8400-e29b-41d4-a716-446655440010",
            document_id: docId,
            snapshot: "PRE_IPO",
            holder_name: "PT Maju Investama Utama",
            holder_type: "CORPORATE",
            share_count: 3000000000,
            ownership_pct: 60.0,
            source_figure: "Gambar 3.1",
            created_at: "2026-06-15T10:35:00Z"
          },
          {
            id: "cc0e8400-e29b-41d4-a716-446655440011",
            document_id: docId,
            snapshot: "PRE_IPO",
            holder_name: "John Doe (Pendiri)",
            holder_type: "INDIVIDUAL",
            share_count: 1500000000,
            ownership_pct: 30.0,
            source_figure: "Gambar 3.1",
            created_at: "2026-06-15T10:35:00Z"
          },
          {
            id: "cc0e8400-e29b-41d4-a716-446655440012",
            document_id: docId,
            snapshot: "PRE_IPO",
            holder_name: "Lembaga Keuangan Kita",
            holder_type: "INSTITUTION",
            share_count: 500000000,
            ownership_pct: 10.0,
            source_figure: "Gambar 3.1",
            created_at: "2026-06-15T10:35:00Z"
          },
          {
            id: "cc0e8400-e29b-41d4-a716-446655440013",
            document_id: docId,
            snapshot: "POST_IPO",
            holder_name: "PT Maju Investama Utama",
            holder_type: "CORPORATE",
            share_count: 3000000000,
            ownership_pct: 45.0,
            source_figure: "Tabel 4.2",
            created_at: "2026-06-15T10:35:00Z"
          },
          {
            id: "cc0e8400-e29b-41d4-a716-446655440014",
            document_id: docId,
            snapshot: "POST_IPO",
            holder_name: "John Doe (Pendiri)",
            holder_type: "INDIVIDUAL",
            share_count: 1500000000,
            ownership_pct: 22.5,
            source_figure: "Tabel 4.2",
            created_at: "2026-06-15T10:35:00Z"
          },
          {
            id: "cc0e8400-e29b-41d4-a716-446655440015",
            document_id: docId,
            snapshot: "POST_IPO",
            holder_name: "Lembaga Keuangan Kita",
            holder_type: "INSTITUTION",
            share_count: 500000000,
            ownership_pct: 7.5,
            source_figure: "Tabel 4.2",
            created_at: "2026-06-15T10:35:00Z"
          },
          {
            id: "cc0e8400-e29b-41d4-a716-446655440016",
            document_id: docId,
            snapshot: "POST_IPO",
            holder_name: "Masyarakat Umum (Publik)",
            holder_type: "PUBLIC",
            share_count: 1666666667,
            ownership_pct: 25.0,
            source_figure: "Tabel 4.2",
            created_at: "2026-06-15T10:35:00Z"
          }
        ],
        dilution_analysis: [
          {
            holder_name: "PT Maju Investama Utama",
            pre_shares: 3000000000,
            pre_pct: 60.0,
            post_shares: 3000000000,
            post_pct: 45.0,
            dilution_pct: 25.0
          },
          {
            holder_name: "John Doe (Pendiri)",
            pre_shares: 1500000000,
            pre_pct: 30.0,
            post_shares: 1500000000,
            post_pct: 22.5,
            dilution_pct: 25.0
          },
          {
            holder_name: "Lembaga Keuangan Kita",
            pre_shares: 500000000,
            pre_pct: 10.0,
            post_shares: 500000000,
            post_pct: 7.5,
            dilution_pct: 25.0
          }
        ]
      });
    }

    // 12. GET /api/v1/documents/{id}/affiliates
    if (path.startsWith("/api/v1/documents/") && path.endsWith("/affiliates") && req.method === "GET") {
      const parts = path.split("/");
      const docId = parts[parts.length - 2];
      const doc = documents.get(docId);

      if (!doc) {
        return errorResponse("NotFoundError", "Document not found.", 404);
      }

      return successResponse({
        affiliate_relation: [
          {
            id: "dd0e8400-e29b-41d4-a716-446655440020",
            document_id: docId,
            entity_a: "PT Maju Bersama Tbk",
            entity_b: "PT Maju Logistik Nusantara",
            relation_type: "PARENT_SUBSIDIARY",
            description: "PT Maju Bersama Tbk memiliki 99.9% saham di PT Maju Logistik Nusantara.",
            source_pages: {
              entity_a: [30],
              relation_type: [30, 31]
            },
            created_at: "2026-06-15T10:36:00Z"
          },
          {
            id: "dd0e8400-e29b-41d4-a716-446655440021",
            document_id: docId,
            entity_a: "PT Maju Bersama Tbk",
            entity_b: "John Doe",
            relation_type: "CONTROLLED_ENTITY",
            description: "John Doe bertindak sebagai Pengendali Utama dari PT Maju Bersama Tbk.",
            source_pages: {
              entity_b: [10],
              relation_type: [10, 11]
            },
            created_at: "2026-06-15T10:36:00Z"
          },
          {
            id: "dd0e8400-e29b-41d4-a716-446655440022",
            document_id: docId,
            entity_a: "PT Maju Logistik Nusantara",
            entity_b: "PT Express Digital",
            relation_type: "JOINT_VENTURE",
            description: "PT Maju Logistik Nusantara memiliki 50% saham di PT Express Digital yang beroperasi di bidang pengiriman jarak dekat.",
            source_pages: {
              relation_type: [34]
            },
            created_at: "2026-06-15T10:36:00Z"
          }
        ]
      });
    }

    // 13. GET /api/v1/documents/{id}/evidence
    if (path.startsWith("/api/v1/documents/") && path.endsWith("/evidence") && req.method === "GET") {
      const parts = path.split("/");
      const docId = parts[parts.length - 2];
      const doc = documents.get(docId);

      if (!doc) {
        return errorResponse("NotFoundError", "Document not found.", 404);
      }

      return successResponse({
        extraction_evidence: [
          {
            id: "ee0e8400-e29b-41d4-a716-446655440030",
            document_id: docId,
            field_ref: "company_profile.exec_summary",
            claimed_value: "PT Maju Bersama Tbk adalah perusahaan teknologi terkemuka di Indonesia...",
            source_pages: {
              field_ref: [12, 13, 14]
            },
            grounded: true,
            confidence: 0.92,
            note: "Diverifikasi berdasarkan bab Ringkasan Eksekutif prospektus.",
            created_at: "2026-06-15T10:36:00Z"
          },
          {
            id: "ee0e8400-e29b-41d4-a716-446655440031",
            document_id: docId,
            field_ref: "ipo_detail.offering_price",
            claimed_value: "Rp 850 per lembar",
            source_pages: {
              field_ref: [60, 61, 62]
            },
            grounded: true,
            confidence: 0.98,
            note: "Cocok dengan bab Keterangan Mengenai Saham Penawaran.",
            created_at: "2026-06-15T10:36:00Z"
          },
          {
            id: "ee0e8400-e29b-41d4-a716-446655440032",
            document_id: docId,
            field_ref: "financial_statement.revenue",
            claimed_value: "Rp 2,500,000,000,000 (FY 2024)",
            source_pages: {
              field_ref: [72, 73]
            },
            grounded: true,
            confidence: 0.95,
            note: "Diverifikasi dengan Laporan Laba Rugi Komprehensif Konsolidasian.",
            created_at: "2026-06-15T10:36:00Z"
          },
          {
            id: "ee0e8400-e29b-41d4-a716-446655440033",
            document_id: docId,
            field_ref: "valuation_metric.pbv",
            claimed_value: "3.2x",
            source_pages: {
              field_ref: [95]
            },
            grounded: true,
            confidence: 0.88,
            note: "Dihitung dari ekuitas Rp 2.03T dan kapitalisasi pasar Rp 6.5T.",
            created_at: "2026-06-15T10:36:00Z"
          }
        ]
      });
    }

    // 14. GET /api/v1/documents/{id}/recommendation
    if (path.startsWith("/api/v1/documents/") && path.endsWith("/recommendation") && req.method === "GET") {
      const parts = path.split("/");
      const docId = parts[parts.length - 2];
      const doc = documents.get(docId);

      if (!doc) {
        return errorResponse("NotFoundError", "Document not found.", 404);
      }

      return successResponse(getRecommendationData(docId));
    }

    // 15. GET /api/v1/documents/{id}/scenarios
    if (path.startsWith("/api/v1/documents/") && path.endsWith("/scenarios") && req.method === "GET") {
      const parts = path.split("/");
      const docId = parts[parts.length - 2];
      const doc = documents.get(docId);

      if (!doc) {
        return errorResponse("NotFoundError", "Document not found.", 404);
      }

      return successResponse({
        scenarios: [
          {
            id: "gg0e8400-e29b-41d4-a716-446655440050",
            document_id: docId,
            kind: "WORST",
            narrative: "Dalam skenario terburuk, pertumbuhan pendapatan melambat menjadi 15% YoY akibat kompetisi regional dan churn pelanggan enterprise. Margin keuntungan bersih tertekan ke 8% karena tingginya biaya server cloud.",
            key_drivers: {
              competition: "Tinggi",
              churn_rate: "12%",
              cloud_costs: "Meningkat"
            },
            basis: "Asumsi konservatif apabila kompetitor global meluncurkan program subsidi harga besar-besaran di Indonesia.",
            created_at: "2026-06-16T10:00:00Z"
          },
          {
            id: "gg0e8400-e29b-41d4-a716-446655440051",
            document_id: docId,
            kind: "MODERATE",
            narrative: "Skenario moderat mengasumsikan pertumbuhan pendapatan 30% sesuai proyeksi manajemen, dengan ekspansi margin operasional bertahap menjadi 18% melalui skala ekonomi.",
            key_drivers: {
              revenue_growth: "30%",
              margin: "Stabil",
              market_share: "Tumbuh Lambat"
            },
            basis: "Berdasarkan pencapaian historis dan target realistis kontrak jangka panjang yang sudah berjalan.",
            created_at: "2026-06-16T10:00:00Z"
          },
          {
            id: "gg0e8400-e29b-41d4-a716-446655440052",
            document_id: docId,
            kind: "BEST",
            narrative: "Skenario terbaik memproyeksikan pertumbuhan 45% didorong oleh akselerasi ekspansi di pasar Vietnam dan Thailand, serta peluncuran sukses modul AI optimasi rute logistik baru dengan margin tinggi.",
            key_drivers: {
              regional_expansion: "Sangat Aktif",
              new_product: "AI Route Optimizer",
              enterprise_wins: "Akseleratif"
            },
            basis: "Asumsi optimis dengan memanfaatkan keunggulan teknologi dan minimnya pemain sejenis di kawasan regional.",
            created_at: "2026-06-16T10:00:00Z"
          }
        ]
      });
    }

    // 16. GET /api/v1/documents/{id}/anomalies
    if (path.startsWith("/api/v1/documents/") && path.endsWith("/anomalies") && req.method === "GET") {
      const parts = path.split("/");
      const docId = parts[parts.length - 2];
      const doc = documents.get(docId);

      if (!doc) {
        return errorResponse("NotFoundError", "Document not found.", 404);
      }

      return successResponse({
        anomalies: [
          {
            id: "hh0e8400-e29b-41d4-a716-446655440060",
            document_id: docId,
            category: "FINANCIAL_DISCREPANCY",
            severity: "HIGH",
            description: "Pertumbuhan pendapatan FY2024 (38.9%) tidak sejalan dengan pertumbuhan arus kas aktivitas operasional yang hanya naik 12% pada periode yang sama. Kesenjangan ini mengindikasikan perpanjangan waktu piutang usaha yang signifikan.",
            evidence_ref: {
              revenue_growth: [72, 73],
              operating_cashflow: [78]
            },
            created_at: "2026-06-16T10:00:00Z"
          },
          {
            id: "hh0e8400-e29b-41d4-a716-446655440061",
            document_id: docId,
            category: "RELATED_PARTY",
            severity: "MEDIUM",
            description: "Transaksi afiliasi (pihak berelasi) mencapai 22% dari total pendapatan usaha perusahaan. Terdapat tingkat ketergantungan yang tinggi terhadap transaksi logistik dengan PT Maju Logistik Nusantara.",
            evidence_ref: {
              related_party_note: [34, 35]
            },
            created_at: "2026-06-16T10:00:00Z"
          },
          {
            id: "hh0e8400-e29b-41d4-a716-446655440062",
            document_id: docId,
            category: "LEGAL_LITIGATION",
            severity: "LOW",
            description: "Anak perusahaan (PT Express Digital) sedang menghadapi sengketa perdata kecil terkait klaim ketenagakerjaan senilai Rp 350 juta. Nilai ini tidak material dan telah dicadangkan penuh.",
            evidence_ref: {
              litigation_note: [112]
            },
            created_at: "2026-06-16T10:00:00Z"
          }
        ]
      });
    }

    // 17. GET /api/v1/documents/{id}/report
    if (path.startsWith("/api/v1/documents/") && path.endsWith("/report") && req.method === "GET") {
      const parts = path.split("/");
      const docId = parts[parts.length - 2];
      const doc = documents.get(docId);

      if (!doc) {
        return errorResponse("NotFoundError", "Document not found.", 404);
      }

      // Compile all sections into one massive response envelope
      return successResponse({
        document_id: docId,
        company_profile: {
          id: "770e8400-e29b-41d4-a716-446655440002",
          document_id: docId,
          exec_summary: "PT Maju Bersama Tbk adalah perusahaan teknologi terkemuka di Indonesia yang berspesialisasi dalam solusi SaaS perusahaan untuk manajemen logistik dan rantai pasok. Didirikan pada tahun 2015, perusahaan telah berkembang untuk melayani lebih dari 500 klien korporasi di seluruh Asia Tenggara.",
          business_pillars: {
            primary: ["Platform SaaS Enterprise", "Solusi Manajemen Logistik", "Analitik Rantai Pasok"],
            secondary: ["Optimasi Rute Berbasis AI", "Pelacakan Armada IoT", "Otomasi Pergudangan"]
          },
          history: "Didirikan pada tahun 2015 oleh tim mantan insinyur Gojek dan Tokopedia. Mengamankan pendanaan Seri A sebesar $5 juta pada tahun 2017, Seri B sebesar $20 juta pada tahun 2019, dan Seri C sebesar $50 juta pada tahun 2022 dipimpin oleh Sequoia Capital India.",
          source_pages: {
            exec_summary: [12, 13, 14],
            business_pillars: [25, 26, 27, 28],
            history: [8, 9, 10]
          },
          created_at: "2026-06-15T10:33:00Z"
        },
        ipo_detail: {
          id: "880e8400-e29b-41d4-a716-446655440003",
          document_id: docId,
          sector: "Teknologi",
          sub_sector: "SaaS Enterprise / Logistik",
          shares_offered: 1500000000,
          ownership_sold_pct: 25.0,
          fairness_flag: "IN_RANGE",
          nominal_price: 100.0,
          offering_price: 850.0,
          final_price: 975.0,
          source_pages: {
            sector: [45],
            shares_offered: [52, 53],
            offering_price: [60, 61, 62]
          },
          created_at: "2026-06-15T10:34:00Z"
        },
        financial_statement: [
          {
            id: "990e8400-e29b-41d4-a716-446655440004",
            document_id: docId,
            period_label: "FY 2024",
            revenue: 2500000000000,
            gross_profit: 1200000000000,
            net_profit: 450000000000,
            dividend: 50000000000,
            currency: "IDR",
            source_pages: { revenue: [72, 73], net_profit: [75, 76] },
            created_at: "2026-06-15T10:34:00Z"
          },
          {
            id: "990e8400-e29b-41d4-a716-446655440005",
            document_id: docId,
            period_label: "FY 2023",
            revenue: 1800000000000,
            gross_profit: 850000000000,
            net_profit: 320000000000,
            dividend: 35000000000,
            currency: "IDR",
            source_pages: { revenue: [70, 71], net_profit: [74] },
            created_at: "2026-06-15T10:34:00Z"
          }
        ],
        fund_allocation: [
          {
            id: "aa0e8400-e29b-41d4-a716-446655440006",
            document_id: docId,
            purpose: "Modal kerja (working capital)",
            percentage: 45.0,
            nominal: 585000000000,
            source_pages: { purpose: [82] },
            created_at: "2026-06-15T10:34:30Z"
          },
          {
            id: "aa0e8400-e29b-41d4-a716-446655440007",
            document_id: docId,
            purpose: "Ekspansi infrastruktur teknologi",
            percentage: 35.0,
            nominal: 455000000000,
            source_pages: { purpose: [83] },
            created_at: "2026-06-15T10:34:30Z"
          }
        ],
        valuation_metric: {
          id: "bb0e8400-e29b-41d4-a716-446655440009",
          document_id: docId,
          market_cap: 6500000000000,
          pbv: 3.2,
          per: 14.44,
          der: 0.85,
          calc_inputs: {
            equity: 2031250000000,
            net_profit: 450000000000,
            total_debt: 1726562500000,
            shares_outstanding: 6666666667
          },
          computed_by: "valuation_agent",
          source_pages: { per: [75, 95], pbv: [95, 96] },
          created_at: "2026-06-15T10:35:00Z"
        },
        affiliate_relation: [
          {
            id: "dd0e8400-e29b-41d4-a716-446655440020",
            document_id: docId,
            entity_a: "PT Maju Bersama Tbk",
            entity_b: "PT Maju Logistik Nusantara",
            relation_type: "PARENT_SUBSIDIARY",
            description: "PT Maju Bersama Tbk memiliki 99.9% saham di PT Maju Logistik Nusantara.",
            source_pages: { entity_a: [30], relation_type: [30, 31] },
            created_at: "2026-06-15T10:36:00Z"
          }
        ],
        ownership_structure: [
          {
            id: "cc0e8400-e29b-41d4-a716-446655440013",
            document_id: docId,
            snapshot: "POST_IPO",
            holder_name: "PT Maju Investama Utama",
            holder_type: "CORPORATE",
            share_count: 3000000000,
            ownership_pct: 45.0,
            source_figure: "Tabel 4.2",
            created_at: "2026-06-15T10:35:00Z"
          },
          {
            id: "cc0e8400-e29b-41d4-a716-446655440016",
            document_id: docId,
            snapshot: "POST_IPO",
            holder_name: "Masyarakat Umum (Publik)",
            holder_type: "PUBLIC",
            share_count: 1666666667,
            ownership_pct: 25.0,
            source_figure: "Tabel 4.2",
            created_at: "2026-06-15T10:35:00Z"
          }
        ],
        dilution_analysis: [
          {
            holder_name: "PT Maju Investama Utama",
            pre_shares: 3000000000,
            pre_pct: 60.0,
            post_shares: 3000000000,
            post_pct: 45.0,
            dilution_pct: 25.0
          }
        ],
        anomalies: [
          {
            id: "hh0e8400-e29b-41d4-a716-446655440060",
            document_id: docId,
            category: "FINANCIAL_DISCREPANCY",
            severity: "HIGH",
            description: "Pertumbuhan pendapatan FY2024 (38.9%) tidak sejalan dengan pertumbuhan arus kas aktivitas operasional yang hanya naik 12%.",
            evidence_ref: { revenue_growth: [72, 73], operating_cashflow: [78] },
            created_at: "2026-06-16T10:00:00Z"
          }
        ],
        recommendation: getRecommendationData(docId),
        disclaimer: "Laporan ini merupakan decision-support tool dan bukan merupakan saran investasi tersertifikasi."
      });
    }

    // 18. POST /api/v1/documents/{id}/review (Human-in-the-loop submit review)
    if (path.startsWith("/api/v1/documents/") && path.endsWith("/review") && req.method === "POST") {
      const parts = path.split("/");
      const docId = parts[parts.length - 2];
      const doc = documents.get(docId);

      if (!doc) {
        return errorResponse("NotFoundError", "Document not found.", 404);
      }

      try {
        const body = await req.json();
        
        // Zod validation equivalent in mock-server
        if (!body.reviewed_by || typeof body.reviewed_by !== "string" || body.reviewed_by.trim() === "") {
          return errorResponse("ValidationError", "Field 'reviewed_by' is required.", 400);
        }
        if (!body.status || !["APPROVED", "OVERRIDDEN"].includes(body.status)) {
          return errorResponse("ValidationError", "Field 'status' must be APPROVED or OVERRIDDEN.", 400);
        }

        console.log(`[Mock Server] Submitting HITL Review for Doc ID: ${docId}`, body);

        // Store review details
        documentReviews.set(docId, {
          reviewed_by: body.reviewed_by,
          status: body.status,
          decision: body.decision,
          reasoning: body.reasoning,
          created_at: new Date().toISOString(),
        });

        // Return updated recommendation data
        return successResponse(getRecommendationData(docId));
      } catch (err) {
        return errorResponse("ValidationError", "Invalid JSON payload.", 400);
      }
    }

    // --- PHASE 5 DASHBOARD MOCK ENDPOINTS ---

    // 1. GET /api/v1/dashboard/stats
    if (path === "/api/v1/dashboard/stats" && req.method === "GET") {
      const totalDocs = documents.size;
      let doneCount = 0;
      let failedCount = 0;
      let processingCount = 0;
      let buyCount = 0;
      let totalConfidence = 0;
      let confidenceCount = 0;

      for (const d of documents.values()) {
        if (d.status === "COMPLETED") doneCount++;
        else if (d.status === "FAILED") failedCount++;
        else processingCount++;
      }

      for (const det of mockDocDetails.values()) {
        if (det.decision === "SUBSCRIBE") buyCount++;
        if (det.confidence !== null) {
          totalConfidence += det.confidence;
          confidenceCount++;
        }
      }

      return successResponse({
        total_documents: totalDocs,
        done_count: doneCount,
        failed_count: failedCount,
        processing_count: processingCount,
        failure_rate_pct: totalDocs > 0 ? (failedCount / totalDocs) * 100 : 0,
        avg_processing_seconds: 45,
        buy_count: buyCount,
        no_buy_count: doneCount - buyCount,
        avg_confidence: confidenceCount > 0 ? totalConfidence / confidenceCount : 0.85,
        last_refreshed: new Date().toISOString(),
      });
    }

    // 2. GET /api/v1/dashboard/documents
    if (path === "/api/v1/dashboard/documents" && req.method === "GET") {
      const statusParam = url.searchParams.get("status");
      const sectorParam = url.searchParams.get("sector");
      const decisionParam = url.searchParams.get("decision");
      const fairnessParam = url.searchParams.get("fairness_flag");
      const searchParam = url.searchParams.get("search");
      const page = Number(url.searchParams.get("page")) || 1;
      const pageSize = Number(url.searchParams.get("page_size")) || 20;

      let docList = [];
      for (const d of documents.values()) {
        const details = mockDocDetails.get(d.id) || {
          sector: "Teknologi",
          decision: "SUBSCRIBE",
          confidence: 0.85,
          anomaly_count: 3,
          high_severity_count: 1,
          processing_seconds: 55,
          created_at: new Date().toISOString()
        };

        docList.push({
          document_id: d.id,
          filename: d.filename,
          status: d.status,
          sector: details.sector,
          decision: details.decision,
          confidence: details.confidence,
          anomaly_count: details.anomaly_count,
          high_severity_count: details.high_severity_count,
          processing_seconds: details.processing_seconds,
          created_at: details.created_at
        });
      }

      // Apply search & filters
      if (statusParam) {
        docList = docList.filter(d => d.status === statusParam);
      }
      if (sectorParam) {
        docList = docList.filter(d => d.sector && d.sector.toLowerCase().includes(sectorParam.toLowerCase()));
      }
      if (decisionParam) {
        docList = docList.filter(d => d.decision === decisionParam);
      }
      if (searchParam) {
        docList = docList.filter(d => d.filename.toLowerCase().includes(searchParam.toLowerCase()));
      }

      // Pagination
      const totalItems = docList.length;
      const totalPages = Math.ceil(totalItems / pageSize) || 1;
      const startIdx = (page - 1) * pageSize;
      const paginatedDocs = docList.slice(startIdx, startIdx + pageSize);

      return successResponse({
        documents: paginatedDocs,
        meta: {
          page,
          page_size: pageSize,
          total_items: totalItems,
          total_pages: totalPages
        }
      });
    }

    // 3. GET /api/v1/dashboard/activity
    if (path === "/api/v1/dashboard/activity" && req.method === "GET") {
      const limit = Number(url.searchParams.get("limit")) || 20;
      return successResponse({
        events: mockActivities.slice(0, limit)
      });
    }

    // 4. GET /api/v1/dashboard/stream (SSE stream)
    if (path === "/api/v1/dashboard/stream" && req.method === "GET") {
      console.log("[Mock Server] Client connected to Dashboard SSE stream");
      const encoder = new TextEncoder();
      let clientController: any = null;
      
      const stream = new ReadableStream({
        start(controller) {
          clientController = controller;
          dashboardSSEControllers.add(controller);
          
          // Immediately push current stats
          const totalDocs = documents.size;
          let doneCount = 0;
          let failedCount = 0;
          let processingCount = 0;
          let buyCount = 0;
          
          for (const d of documents.values()) {
            if (d.status === "COMPLETED") doneCount++;
            else if (d.status === "FAILED") failedCount++;
            else processingCount++;
          }
          for (const det of mockDocDetails.values()) {
            if (det.decision === "SUBSCRIBE") buyCount++;
          }

          const initialStats = {
            total_documents: totalDocs,
            done_count: doneCount,
            failed_count: failedCount,
            processing_count: processingCount,
            failure_rate_pct: totalDocs > 0 ? (failedCount / totalDocs) * 100 : 0,
            avg_processing_seconds: 45,
            buy_count: buyCount,
            no_buy_count: doneCount - buyCount,
            avg_confidence: 0.85,
            last_refreshed: new Date().toISOString()
          };

          const payload = JSON.stringify({ event_type: "stats", data: initialStats });
          try {
            controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
          } catch (e) {}
        },
        cancel() {
          if (clientController) {
            dashboardSSEControllers.delete(clientController);
          }
          console.log("[Mock Server] Dashboard SSE stream client disconnected");
        }
      });

      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-store, no-cache, must-revalidate",
          "Connection": "keep-alive",
          "Access-Control-Allow-Origin": "*",
        }
      });
    }

    // 5. POST /api/v1/dashboard/jobs/{id}/retry
    if (path.startsWith("/api/v1/dashboard/jobs/") && path.endsWith("/retry") && req.method === "POST") {
      const parts = path.split("/");
      const jobId = parts[parts.length - 2];
      const oldJob = activeJobs.get(jobId);

      if (!oldJob) {
        return errorResponse("NotFoundError", "Job not found.", 404);
      }

      const newJobId = randomUUID();
      const docId = oldJob.document_id;
      const cleanFilename = oldJob.filename.replace(/fail/gi, "fixed");

      const newJob: MockJobState = {
        id: newJobId,
        document_id: docId,
        status: "QUEUED",
        stage: "PARSE",
        progress: 0,
        error: null,
        filename: cleanFilename,
      };

      activeJobs.set(newJobId, newJob);

      const doc = documents.get(docId);
      if (doc) {
        doc.status = "QUEUED";
        doc.filename = cleanFilename;
      }

      console.log(`[Mock Server] Dashboard Job retry accepted. Old Job ID: ${jobId} -> New Job ID: ${newJobId}`);

      const retryEv = {
        id: randomUUID(),
        event_type: "JOB_RETRIED" as const,
        document_id: docId,
        job_id: newJobId,
        filename: cleanFilename,
        timestamp: new Date().toISOString(),
        details: {
          stage: "PARSE" as const,
          progress: 0
        }
      };
      mockActivities.unshift(retryEv);
      broadcastDashboardEvent("job_retried", retryEv);

      setTimeout(async () => {
        const steps = [
          { status: "RUNNING" as const, stage: "PARSE" as const, progress: 20, delay: 1000 },
          { status: "RUNNING" as const, stage: "EXTRACT_PROFILE" as const, progress: 50, delay: 1000 },
          { status: "RUNNING" as const, stage: "EXTRACT_IPO" as const, progress: 80, delay: 1000 },
          { status: "COMPLETED" as const, stage: "COMPLETED" as const, progress: 100, delay: 1000 },
        ];

        for (const step of steps) {
          await new Promise(resolve => setTimeout(resolve, step.delay));
          newJob.status = step.status;
          newJob.stage = step.stage;
          newJob.progress = step.progress;

          if (doc) doc.status = step.status === "RUNNING" ? "PROCESSING" : step.status;

          const details = mockDocDetails.get(docId);
          if (details) {
            details.created_at = new Date().toISOString();
            if (step.status === "COMPLETED") {
              details.sector = "Teknologi";
              details.decision = "SUBSCRIBE";
              details.confidence = 0.88;
              details.anomaly_count = 2;
              details.processing_seconds = 45;
            }
          }

          let dashboardEvType = "PROGRESS_UPDATE";
          if (step.status === "RUNNING" && step.progress === 20) dashboardEvType = "JOB_STARTED";
          else if (step.status === "COMPLETED") dashboardEvType = "JOB_COMPLETED";

          const dashboardActivityEvent = {
            id: randomUUID(),
            event_type: dashboardEvType,
            document_id: docId,
            job_id: newJobId,
            filename: cleanFilename,
            timestamp: new Date().toISOString(),
            details: {
              stage: step.stage,
              progress: step.progress,
              decision: step.status === "COMPLETED" ? "SUBSCRIBE" : undefined,
              confidence: step.status === "COMPLETED" ? 0.88 : undefined
            }
          };

          if (step.status !== "RUNNING" || step.progress === 20) {
            mockActivities.unshift(dashboardActivityEvent);
          }
          broadcastDashboardEvent(dashboardEvType.toLowerCase(), dashboardActivityEvent);
        }
      }, 100);

      return successResponse({
        document_id: docId,
        job_id: newJobId,
        status: "QUEUED",
        message: "Retry initiated. Ingestion pipeline restarted.",
      }, 202);
    }

    // 6. GET /api/v1/documents/{id}/overview
    if (path.startsWith("/api/v1/documents/") && path.endsWith("/overview") && req.method === "GET") {
      const parts = path.split("/");
      const docId = parts[parts.length - 2];
      const doc = documents.get(docId);

      if (!doc) {
        return errorResponse("NotFoundError", "Document not found.", 404);
      }

      const details = mockDocDetails.get(docId) || {
        sector: "Teknologi",
        decision: "SUBSCRIBE",
        confidence: 0.85,
        anomaly_count: 3,
        high_severity_count: 1,
        processing_seconds: 55,
        created_at: new Date().toISOString()
      };

      return successResponse({
        document_id: docId,
        filename: doc.filename,
        status: doc.status,
        company: {
          name: doc.filename.replace("Prospectus_", "").replace("_Tbk.pdf", " Tbk"),
          sector: details.sector
        },
        ipo: {
          offering_price: 850,
          shares_offered: 1500000000
        },
        valuation: {
          per: 14.44,
          pbv: 3.2,
          market_cap: 6500000000000
        },
        recommendation: {
          decision: details.decision,
          confidence: details.confidence
        },
        top_anomalies: [
          { category: "FINANCIAL_DISCREPANCY", severity: "HIGH" },
          { category: "RELATED_PARTY", severity: "MEDIUM" }
        ],
        processing: {
          seconds: details.processing_seconds
        }
      });
    }

    // 7. GET /api/v1/documents/{id}/export
    if (path.startsWith("/api/v1/documents/") && path.endsWith("/export") && req.method === "GET") {
      const parts = path.split("/");
      const docId = parts[parts.length - 2];
      const format = url.searchParams.get("format") || "json";
      const doc = documents.get(docId);

      if (!doc) {
        return errorResponse("NotFoundError", "Document not found.", 404);
      }

      if (doc.status !== "COMPLETED") {
        return errorResponse("ConflictError", "Analisis belum selesai. Tidak dapat mengekspor laporan.", 409);
      }

      const base64Content = format === "json" 
        ? btoa(JSON.stringify({ document_id: docId, filename: doc.filename, status: doc.status, report: "Mocked Full Report Content" }))
        : btoa("MOCK PDF CONTENT LINES GO HERE");

      return successResponse({
        format,
        filename: `${doc.filename.replace(".pdf", "")}_report.${format}`,
        content: base64Content
      });
    }

    return errorResponse("NotFoundError", "Endpoint not found.", 404);
  },
});

console.log(`[Mock Server] Running on http://localhost:${server.port}`);
