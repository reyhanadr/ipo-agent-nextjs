import { fetchEnvelope } from "./client";
import type { AskQuestionResponse, Citation } from "./schemas";

export async function jsonTypewriter(
  docId: string,
  question: string,
  onToken: (token: string) => void,
  signal?: AbortSignal
): Promise<AskQuestionResponse> {
  const data = await fetchEnvelope<AskQuestionResponse>(
    `/documents/${docId}/ask`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ question }),
      signal,
    }
  );

  if (signal?.aborted) {
    throw new DOMException("Aborted", "AbortError");
  }

  // Tokenize the answer into words and whitespace to stream it naturally
  const tokens = data.answer.match(/(\s+|\S+)/g) || [data.answer];

  for (const token of tokens) {
    if (signal?.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }

    onToken(token);

    // Simulate typing delay: ~20ms for non-whitespace, ~5ms for whitespace
    const isWhitespace = /^\s+$/.test(token);
    const ms = isWhitespace ? 5 : 20;

    await new Promise<void>((resolve, reject) => {
      if (signal?.aborted) return reject(new DOMException("Aborted", "AbortError"));
      const onAbort = () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      };
      const timer = setTimeout(() => {
        signal?.removeEventListener("abort", onAbort);
        resolve();
      }, ms);
      signal?.addEventListener("abort", onAbort);
    });
  }

  return data;
}
