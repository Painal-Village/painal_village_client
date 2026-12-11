export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  timeoutMs?: number;
}

const DEFAULT_TIMEOUT_MS = 15000;

/**
 * Centralized HTTP client wrapping fetch with timeouts, JSON/text parsing,
 * and consistent error normalization for Spring Boot responses.
 */
export async function apiRequest<T>(
  url: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, timeoutMs = DEFAULT_TIMEOUT_MS, headers, signal, ...rest } = options;

  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      controller.abort();
    } else {
      signal.addEventListener("abort", onExternalAbort);
    }
  }

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const requestHeaders: Record<string, string> = {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(headers as Record<string, string>),
    };

    const response = await fetch(url, {
      ...rest,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const rawText = await response.text();
    let parsed: any = null;

    if (rawText) {
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = rawText;
      }
    }

    if (!response.ok) {
      const errorMessage =
        (parsed && typeof parsed === "object" && (parsed.error || parsed.message)) ||
        (typeof parsed === "string" && parsed.trim()) ||
        response.statusText ||
        `Request failed with status ${response.status}`;

      throw new ApiError(errorMessage, response.status);
    }

    return parsed as T;
  } catch (err: any) {
    if (err instanceof ApiError) {
      throw err;
    }
    if (err?.name === "AbortError") {
      if (timedOut) {
        throw new ApiError("Timeout Error", 408);
      }
      throw new ApiError("Request aborted", 0);
    }
    throw new ApiError(err?.message || "Network request failed", 0);
  } finally {
    clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener("abort", onExternalAbort);
    }
  }
}
