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
  
  // Split berdasarkan baris baru (\n atau \r\n)
  const lines = buffer.value.split(/\r?\n/);
  
  // Baris terakhir adalah sisa buffer yang belum selesai (parsial)
  // pop() akan mengambil baris terakhir ini, jika kosong berarti chunk berakhir pas di \n
  buffer.value = lines.pop() || "";
  
  const events: JobStreamEvent[] = [];
  
  for (const line of lines) {
    const trimmed = line.trim();
    
    // Hiraukan baris kosong dan komentar SSE (dimulai dengan :)
    if (!trimmed || trimmed.startsWith(":")) {
      continue;
    }
    
    if (trimmed.startsWith("data:")) {
      const payload = trimmed.slice(5).trim();
      if (!payload) continue;
      
      try {
        const parsed = JSON.parse(payload);
        
        // Validasi struktur minimal
        if (parsed && typeof parsed === "object" && "job_id" in parsed && "status" in parsed) {
          events.push(parsed as JobStreamEvent);
        }
      } catch (err) {
        console.error("Gagal melakukan parse payload SSE JSON:", payload, err);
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
  
  const lines = buffer.value.split(/\r?\n/);
  buffer.value = lines.pop() || "";
  
  const events: any[] = [];
  
  for (const line of lines) {
    const trimmed = line.trim();
    
    if (!trimmed || trimmed.startsWith(":")) {
      continue;
    }
    
    if (trimmed.startsWith("data:")) {
      const payload = trimmed.slice(5).trim();
      if (!payload) continue;
      
      try {
        const parsed = JSON.parse(payload);
        if (parsed && typeof parsed === "object") {
          events.push(parsed);
        }
      } catch (err) {
        console.error("Gagal melakukan parse payload SSE JSON dashboard:", payload, err);
      }
    }
  }
  
  return events;
}

