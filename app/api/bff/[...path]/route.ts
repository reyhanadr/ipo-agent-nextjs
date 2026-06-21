import { NextRequest, NextResponse } from "next/server";

// Ensure this route is never statically optimized — required for SSE streaming & dynamic proxy
export const dynamic = "force-dynamic";

const useMock = process.env.USE_MOCK_SERVER === "true";
const API_BASE = useMock
  ? (process.env.MOCK_API_BASE || "http://localhost:9000")
  : process.env.IPO_API_BASE;
const API_KEY = useMock
  ? (process.env.MOCK_API_KEY || "nandskyayubanget")
  : process.env.IPO_API_KEY;

function checkEnv() {
  if (!API_BASE || !API_KEY) {
    return {
      status: "error",
      data: null,
      error: {
        code: "ConfigurationError",
        message: useMock
          ? "Server environment variables MOCK_API_BASE or MOCK_API_KEY are not configured."
          : "Server environment variables IPO_API_BASE or IPO_API_KEY are not configured.",
        details: {},
      },
      meta: { timestamp: new Date().toISOString(), version: "1.0" },
    };
  }
  return null;
}

async function handleRequest(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const envError = checkEnv();
  if (envError) {
    return NextResponse.json(envError, { status: 500 });
  }

  // Await the catch-all path parameter
  const resolvedParams = await params;
  const pathParts = resolvedParams.path || [];
  const subPath = pathParts.join("/");

  // Determine query parameters
  const { search } = new URL(request.url);

  // Construct target backend API URL
  const targetUrl = `${API_BASE}/api/v1/${subPath}${search}`;

  // Check if this is a stream path (e.g. ends with /stream)
  const isStream = subPath.endsWith("/stream");

  // Prepare headers
  const headers = new Headers();
  headers.set("Authorization", `Bearer ${API_KEY}`);

  // Forward useful headers from client
  const clientContentType = request.headers.get("Content-Type");
  if (clientContentType) {
    headers.set("Content-Type", clientContentType);
  }
  const clientAccept = request.headers.get("Accept");
  if (clientAccept) {
    headers.set("Accept", clientAccept);
  }

  // Request init options
  const init: RequestInit = {
    method: request.method,
    headers,
  };

  // Read body as ArrayBuffer to safely pass it to fetch without stream/duplex issues
  if (request.method !== "GET" && request.method !== "HEAD") {
    try {
      const buffer = await request.arrayBuffer();
      if (buffer.byteLength > 0) {
        init.body = buffer;
      }
    } catch (e) {
      // Body may be empty
    }
  }

  try {
    const backendResponse = await fetch(targetUrl, init);

    // If it is an SSE stream, pipe the stream directly to the client
    if (isStream && backendResponse.ok && backendResponse.body) {
      const headersOut = new Headers();
      headersOut.set("Content-Type", "text/event-stream");
      headersOut.set("Cache-Control", "no-store, no-cache, must-revalidate");
      headersOut.set("Connection", "keep-alive");

      return new Response(backendResponse.body, {
        status: backendResponse.status,
        headers: headersOut,
      });
    }

    // Otherwise, parse and return the JSON payload
    const contentType = backendResponse.headers.get("Content-Type") || "";
    if (contentType.includes("application/json")) {
      const json = await backendResponse.json();
      return NextResponse.json(json, { status: backendResponse.status });
    }

    // Fallback if not JSON (e.g., plain text or error html)
    const text = await backendResponse.text();
    return new Response(text, {
      status: backendResponse.status,
      headers: { "Content-Type": contentType },
    });
  } catch (err) {
    console.error("BFF Proxy Error:", err);
    return NextResponse.json(
      {
        status: "error",
        data: null,
        error: {
          code: "ProxyError",
          message: "Gagal berkomunikasi dengan server backend.",
          details: { error: String(err) },
        },
        meta: { timestamp: new Date().toISOString(), version: "1.0" },
      },
      { status: 502 }
    );
  }
}

export async function GET(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return handleRequest(request, context);
}

export async function POST(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return handleRequest(request, context);
}

export async function PUT(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return handleRequest(request, context);
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return handleRequest(request, context);
}
