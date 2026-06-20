export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public details: Record<string, unknown>,
    public httpStatus: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export interface SuccessEnvelope<T> {
  status: "success";
  data: T;
  meta: { timestamp: string; version: string };
}

export interface ErrorEnvelope {
  status: "error";
  data: null;
  error: {
    code: string;
    message: string;
    details: Record<string, unknown>;
  };
  meta: { timestamp: string; version: string };
}

export async function fetchEnvelope<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  // Client calls same-origin BFF proxy path (e.g. /api/bff/...)
  const url = path.startsWith("/api/bff") ? path : `/api/bff${path}`;

  let response: Response;
  try {
    response = await fetch(url, init);
  } catch (err) {
    throw new ApiError(
      "NetworkError",
      "Gagal terhubung ke server. Silakan periksa koneksi internet Anda.",
      { originalError: String(err) },
      0
    );
  }

  let json: SuccessEnvelope<T> | ErrorEnvelope;
  try {
    const text = await response.text();
    if (!text) {
      throw new Error("Empty response");
    }
    json = JSON.parse(text);
  } catch (err) {
    throw new ApiError(
      "ParsingError",
      `Gagal memproses respons dari server (${response.status}).`,
      { statusText: response.statusText, originalError: String(err) },
      response.status
    );
  }

  if (json.status === "error") {
    throw new ApiError(
      json.error.code || "UnknownError",
      json.error.message || "Terjadi kesalahan pada server.",
      json.error.details || {},
      response.status
    );
  }

  if (response.ok && json.status === "success") {
    return json.data;
  }

  throw new ApiError(
    "UnhandledError",
    "Terjadi kesalahan yang tidak terduga.",
    { rawResponse: json },
    response.status
  );
}
