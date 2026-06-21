export interface JobStreamEvent {
  job_id: string;
  status: "QUEUED" | "RUNNING" | "COMPLETED" | "FAILED";
  progress: number;
  stage?: "PARSE" | "EXTRACT_PROFILE" | "EXTRACT_IPO" | "COMPLETED" | null;
  error?: { code: string; message: string; details?: any } | null;
}

/**
 * Memproses chunk string dari SSE stream, membaginya per baris,
 * dan mengekstrak objek JobStreamEvent dari baris yang berawalan "data:".
 * 
 * @param chunk String chunk baru dari stream reader
 * @param buffer Objek pembungkus string untuk menyimpan baris parsial yang belum lengkap
 * @returns Array event JobStreamEvent yang berhasil di-parse
 */
export function parseSSELines(chunk: string, buffer: { value: string }): JobStreamEvent[] {
  buffer.value += chunk;
  
  // Split berdasarkan double newlines (pemisah pesan standard SSE)
  const blocks = buffer.value.split(/\r?\n\r?\n/);
  
  // Blok terakhir mungkin belum lengkap, simpan di buffer
  buffer.value = blocks.pop() || "";
  
  const events: JobStreamEvent[] = [];
  
  for (const block of blocks) {
    const trimmedBlock = block.trim();
    if (!trimmedBlock) continue;
    
    let dataPayload = "";
    const lines = trimmedBlock.split(/\r?\n/);
    for (const line of lines) {
      const trimmedLine = line.trim();
      if (!trimmedLine || trimmedLine.startsWith(":")) {
        continue;
      }
      
      if (trimmedLine.startsWith("data:")) {
        dataPayload += (dataPayload ? "\n" : "") + trimmedLine.slice(5).trim();
      }
    }
    
    if (dataPayload) {
      try {
        const parsed = JSON.parse(dataPayload);
        
        // Validasi struktur minimal
        if (parsed && typeof parsed === "object" && "job_id" in parsed && "status" in parsed) {
          const event = parsed as any;
          if (event.status === "DONE" || event.status === "SUCCESS") {
            event.status = "COMPLETED";
          } else if (event.status === "FAILURE") {
            event.status = "FAILED";
          }
          events.push(event as JobStreamEvent);
        }
      } catch (err) {
        console.error("Gagal melakukan parse payload SSE JSON:", dataPayload, err);
      }
    }
  }
  
  return events;
}

/**
 * Memproses chunk string dari SSE stream khusus dashboard, membaginya per baris,
 * dan mengekstrak objek event dari baris yang berawalan "data:".
 * 
 * @param chunk String chunk baru dari stream reader
 * @param buffer Objek pembungkus string untuk menyimpan baris parsial yang belum lengkap
 * @returns Array event yang berhasil di-parse
 */
export function parseDashboardSSELines(chunk: string, buffer: { value: string }): any[] {
  buffer.value += chunk;
  
  // Split berdasarkan double newlines (pemisah pesan standard SSE)
  const blocks = buffer.value.split(/\r?\n\r?\n/);
  
  // Blok terakhir mungkin belum lengkap, simpan di buffer
  buffer.value = blocks.pop() || "";
  
  const events: any[] = [];
  
  for (const block of blocks) {
    const trimmedBlock = block.trim();
    if (!trimmedBlock) continue;
    
    let eventType: string | undefined = undefined;
    let dataPayload = "";
    
    const lines = trimmedBlock.split(/\r?\n/);
    for (const line of lines) {
      const trimmedLine = line.trim();
      if (!trimmedLine || trimmedLine.startsWith(":")) {
        continue;
      }
      
      if (trimmedLine.startsWith("event:")) {
        eventType = trimmedLine.slice(6).trim();
      } else if (trimmedLine.startsWith("data:")) {
        dataPayload += (dataPayload ? "\n" : "") + trimmedLine.slice(5).trim();
      }
    }
    
    if (dataPayload) {
      try {
        const parsed = JSON.parse(dataPayload);
        if (parsed && typeof parsed === "object") {
          // Normalize status field in parsed object if present
          if ("status" in parsed && typeof (parsed as any).status === "string") {
            const rawStatus = (parsed as any).status;
            if (rawStatus === "DONE" || rawStatus === "SUCCESS") {
              (parsed as any).status = "COMPLETED";
            } else if (rawStatus === "FAILURE") {
              (parsed as any).status = "FAILED";
            }
          }
          
          // Normalize status field in nested data (mock envelope format) if present
          if (
            "data" in parsed &&
            parsed.data &&
            typeof parsed.data === "object" &&
            "status" in (parsed.data as any)
          ) {
            const rawStatus = (parsed.data as any).status;
            if (rawStatus === "DONE" || rawStatus === "SUCCESS") {
              (parsed.data as any).status = "COMPLETED";
            } else if (rawStatus === "FAILURE") {
              (parsed.data as any).status = "FAILED";
            }
          }

          // Kasus 1: Format amplop kustom dari mock server (memiliki event_type dan data di dalam payload)
          if ("event_type" in parsed && "data" in parsed) {
            events.push({
              event_type: parsed.event_type,
              data: parsed.data
            });
          } else {
            // Kasus 2: Format standard SSE (payload adalah objek data langsung)
            // Tentukan apakah ini data "stats" atau event aktivitas.
            // Stats dikenali dari tipe event SSE header "stats" atau properti total_documents
            const isStats = 
              eventType === "stats" || 
              ("total_documents" in parsed && "done_count" in parsed);
              
            if (isStats) {
              events.push({
                event_type: "stats",
                data: parsed
              });
            } else {
              // Event aktivitas. useDashboardStream mengharapkan data diisi objek aktivitas itu sendiri,
              // dan event_type berupa apa saja yang bukan "stats" (untuk memicu percabangan else).
              events.push({
                event_type: eventType || (parsed as any).event_type?.toLowerCase() || "activity",
                data: parsed
              });
            }
          }
        }
      } catch (err) {
        console.error("Gagal melakukan parse payload SSE JSON dashboard:", dataPayload, err);
      }
    }
  }
  
  return events;
}

