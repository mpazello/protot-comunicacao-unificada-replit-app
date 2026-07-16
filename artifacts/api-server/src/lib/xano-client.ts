/**
 * Shared helpers for talking to the external Xano-hosted "Integra" backend
 * (demandas, informativos, read/favorite logs). Xano is a third-party BaaS
 * with per-workspace rate limits, so all calls go through a small
 * retry-with-backoff wrapper.
 */

const MAX_RETRIES = 5;
const BASE_DELAY_MS = 600;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Fetch with exponential backoff + jitter on HTTP 429 (Xano rate limiting). */
export async function fetchWithRetry(
  url: string,
  init?: RequestInit,
): Promise<Response> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { Accept: "application/json", ...(init?.headers ?? {}) },
        ...init,
      });

      if (response.status === 429 && attempt < MAX_RETRIES) {
        const delay = BASE_DELAY_MS * 2 ** attempt + Math.random() * 200;
        await sleep(delay);
        continue;
      }

      return response;
    } catch (err) {
      lastError = err;
      if (attempt < MAX_RETRIES) {
        const delay = BASE_DELAY_MS * 2 ** attempt + Math.random() * 200;
        await sleep(delay);
        continue;
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(`Failed to fetch ${url} after ${MAX_RETRIES + 1} attempts`);
}

/** Parses Xano's Brazilian date format ("dd/MM/yyyy HH:mm" or "dd/MM/yyyy") into an ISO string. Falls back to the raw value. */
export function parseBrDateTime(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const str = String(value).trim();
  if (!str) return null;

  const match = str.match(
    /^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?$/,
  );
  if (match) {
    const [, day, month, year, hour = "00", minute = "00"] = match;
    const iso = `${year}-${month}-${day}T${hour}:${minute}:00`;
    const parsed = new Date(iso);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
  }

  const fallback = new Date(str);
  if (!Number.isNaN(fallback.getTime())) {
    return fallback.toISOString();
  }

  return str;
}

/** Coerces Xano's "VERDADEIRO"/"FALSO" (or boolean/number) flags into a real boolean. */
export function parseBrBoolean(value: unknown): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  if (typeof value === "string") {
    const normalized = value.trim().toUpperCase();
    return normalized === "VERDADEIRO" || normalized === "TRUE" || normalized === "1";
  }
  return false;
}
