import { expect, test, mock, describe, beforeAll, afterAll } from "bun:test";
import { fetchEnvelope, ApiError } from "./client";

describe("fetchEnvelope", () => {
  const originalFetch = global.fetch;

  afterAll(() => {
    global.fetch = originalFetch;
  });

  test("should successfully unwrap data on success envelope", async () => {
    const mockResponseData = { id: 1, name: "Prospectus.pdf" };
    
    global.fetch = mock(() => {
      return Promise.resolve(
        new Response(
          JSON.stringify({
            status: "success",
            data: mockResponseData,
            meta: { timestamp: new Date().toISOString(), version: "1.0" },
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }
        )
      );
    });

    const result = await fetchEnvelope<{ id: number; name: string }>("/documents/1");
    expect(result).toEqual(mockResponseData);
  });

  test("should throw ApiError on status error envelope", async () => {
    global.fetch = mock(() => {
      return Promise.resolve(
        new Response(
          JSON.stringify({
            status: "error",
            data: null,
            error: {
              code: "ValidationError",
              message: "File is not a PDF",
              details: { field: "file" },
            },
            meta: { timestamp: new Date().toISOString(), version: "1.0" },
          }),
          {
            status: 400,
            headers: { "Content-Type": "application/json" },
          }
        )
      );
    });

    try {
      await fetchEnvelope("/documents");
      expect(true).toBe(false); // Should not reach here
    } catch (err: any) {
      expect(err).toBeInstanceOf(ApiError);
      expect(err.code).toBe("ValidationError");
      expect(err.message).toBe("File is not a PDF");
      expect(err.httpStatus).toBe(400);
      expect(err.details).toEqual({ field: "file" });
    }
  });

  test("should throw ApiError on network error", async () => {
    global.fetch = mock(() => {
      return Promise.reject(new Error("Connection refused"));
    });

    try {
      await fetchEnvelope("/health");
      expect(true).toBe(false); // Should not reach here
    } catch (err: any) {
      expect(err).toBeInstanceOf(ApiError);
      expect(err.code).toBe("NetworkError");
      expect(err.message).toContain("Gagal terhubung ke server");
      expect(err.httpStatus).toBe(0);
    }
  });

  test("should throw ApiError on non-JSON response", async () => {
    global.fetch = mock(() => {
      return Promise.resolve(
        new Response("Internal Server Error HTML", {
          status: 500,
          headers: { "Content-Type": "text/html" },
        })
      );
    });

    try {
      await fetchEnvelope("/health");
      expect(true).toBe(false); // Should not reach here
    } catch (err: any) {
      expect(err).toBeInstanceOf(ApiError);
      expect(err.code).toBe("ParsingError");
      expect(err.httpStatus).toBe(500);
    }
  });
});
