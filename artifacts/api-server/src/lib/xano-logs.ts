import { fetchWithRetry } from "./xano-client";

/**
 * Read (controle_leitura) and favorite (favoritos) tracking now live on Xano
 * instead of our own Postgres tables, so every informativo/demanda "read" or
 * "favorite" toggle from the app is reflected back into the same Integra
 * backend the rest of the org uses.
 */
const CONTROLE_LEITURA_URL =
  "https://x8ki-letl-twmt.n7.xano.io/api:LMe1w_DC/controle_leitura";
const FAVORITOS_URL = "https://x8ki-letl-twmt.n7.xano.io/api:-4ZgJRKq/favoritos";

export interface XanoReadLog {
  id: number | string;
  created_at?: number | string | null;
  info_id: string;
  system: string;
  _id?: string | null;
  title: string;
  user_name: string;
}

export interface XanoFavoriteLog {
  id: number | string;
  created_at?: number | string | null;
  info_id: string;
  type: "demanda" | "informativo" | string;
  system: string;
  _id?: string | null;
  title: string;
  user_name: string;
}

// Xano applies per-workspace rate limits, so these caches favor fewer calls
// over perfectly fresh reads; every write path below invalidates the
// relevant cache immediately so writes are still reflected right away.
const READ_CACHE_TTL_MS = 30_000;
let readCache: { data: XanoReadLog[]; fetchedAt: number } | null = null;

const FAVORITE_CACHE_TTL_MS = 30_000;
let favoriteCache: { data: XanoFavoriteLog[]; fetchedAt: number } | null = null;

export async function listReadLogs(forceRefresh = false): Promise<XanoReadLog[]> {
  if (!forceRefresh && readCache && Date.now() - readCache.fetchedAt < READ_CACHE_TTL_MS) {
    return readCache.data;
  }
  try {
    const response = await fetchWithRetry(CONTROLE_LEITURA_URL);
    if (!response.ok) {
      throw new Error(`controle_leitura request failed with status ${response.status}`);
    }
    const data = (await response.json()) as XanoReadLog[];
    readCache = { data, fetchedAt: Date.now() };
    return data;
  } catch (err) {
    // The log service is best-effort context for pages like the dashboard
    // and Informativos list — a rate limit or outage there shouldn't take
    // the whole page down. Fall back to the last known-good snapshot (even
    // if stale) so read state degrades to "unknown" instead of erroring.
    console.warn(
      `[xano-logs] listReadLogs failed, serving ${readCache ? "stale cache" : "empty fallback"}:`,
      err instanceof Error ? err.message : err,
    );
    return readCache?.data ?? [];
  }
}

export async function listFavoriteLogs(forceRefresh = false): Promise<XanoFavoriteLog[]> {
  if (
    !forceRefresh &&
    favoriteCache &&
    Date.now() - favoriteCache.fetchedAt < FAVORITE_CACHE_TTL_MS
  ) {
    return favoriteCache.data;
  }
  try {
    const response = await fetchWithRetry(FAVORITOS_URL);
    if (!response.ok) {
      throw new Error(`favoritos request failed with status ${response.status}`);
    }
    const data = (await response.json()) as XanoFavoriteLog[];
    favoriteCache = { data, fetchedAt: Date.now() };
    return data;
  } catch (err) {
    // Same rationale as listReadLogs: degrade to stale/empty favorite state
    // rather than surfacing a 500 to the dashboard/demandas/informativos pages.
    console.warn(
      `[xano-logs] listFavoriteLogs failed, serving ${favoriteCache ? "stale cache" : "empty fallback"}:`,
      err instanceof Error ? err.message : err,
    );
    return favoriteCache?.data ?? [];
  }
}

export async function markRead(params: {
  infoId: string;
  system: string;
  systemId: string;
  title: string;
  userName: string;
}): Promise<void> {
  // Idempotent: don't create a second read-log row if one already exists.
  // Uses the cached list (not a forced refresh) to limit Xano call volume;
  // the cache is invalidated right after every write below.
  const existing = await listReadLogs();
  if (existing.some((l) => l.info_id === params.infoId)) return;

  const response = await fetchWithRetry(CONTROLE_LEITURA_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      info_id: params.infoId,
      system: params.system,
      _id: params.systemId,
      title: params.title,
      user_name: params.userName,
    }),
  });
  if (!response.ok) {
    throw new Error(`controle_leitura POST failed with status ${response.status}`);
  }
  readCache = null;
}

export async function unmarkRead(infoId: string): Promise<void> {
  const logs = await listReadLogs();
  const matches = logs.filter((l) => l.info_id === infoId);
  if (matches.length === 0) return;

  await Promise.all(
    matches.map(async (match) => {
      const response = await fetchWithRetry(`${CONTROLE_LEITURA_URL}/${match.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error(`controle_leitura DELETE failed with status ${response.status}`);
      }
    }),
  );
  readCache = null;
}

/**
 * The `favoritos` table's `info_id` column is a Xano integer field, unlike
 * `controle_leitura`'s (a string). We can't store our prefixed ids
 * (`integra-86`, `xano-info-394`) there directly, so we store the bare
 * numeric id and rely on `type` to disambiguate demandas from informativos
 * when mapping back.
 */
function toPrefixedId(type: string, rawId: number | string): string {
  return type === "demanda" ? `integra-${rawId}` : `xano-info-${rawId}`;
}

function extractRawId(prefixedId: string): number {
  const match = prefixedId.match(/-(\d+)$/);
  const rawId = match ? Number(match[1]) : NaN;
  if (Number.isNaN(rawId)) {
    throw new Error(`Could not extract a numeric id from "${prefixedId}"`);
  }
  return rawId;
}

export async function addFavorite(params: {
  infoId: string;
  type: "demanda" | "informativo";
  system: string;
  systemId: string;
  title: string;
  userName: string;
}): Promise<void> {
  const rawId = extractRawId(params.infoId);

  // Idempotent: don't create a second favorite row if one already exists.
  // Uses the cached list (not a forced refresh) to limit Xano call volume;
  // the cache is invalidated right after every write below.
  const existing = await listFavoriteLogs();
  if (existing.some((l) => l.type === params.type && Number(l.info_id) === rawId)) {
    return;
  }

  const response = await fetchWithRetry(FAVORITOS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      info_id: rawId,
      type: params.type,
      system: params.system,
      _id: params.systemId,
      title: params.title,
      user_name: params.userName,
    }),
  });
  if (!response.ok) {
    throw new Error(`favoritos POST failed with status ${response.status}`);
  }
  favoriteCache = null;
}

export async function removeFavorite(
  infoId: string,
  type: "demanda" | "informativo",
): Promise<void> {
  const rawId = extractRawId(infoId);
  const logs = await listFavoriteLogs();
  const matches = logs.filter((l) => l.type === type && Number(l.info_id) === rawId);
  if (matches.length === 0) return;

  await Promise.all(
    matches.map(async (match) => {
      const response = await fetchWithRetry(`${FAVORITOS_URL}/${match.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error(`favoritos DELETE failed with status ${response.status}`);
      }
    }),
  );
  favoriteCache = null;
}

export async function getReadIdSet(): Promise<Set<string>> {
  const logs = await listReadLogs();
  return new Set(logs.map((l) => String(l.info_id)));
}

export async function getFavoritedIdSet(type?: "demanda" | "informativo"): Promise<Set<string>> {
  const logs = await listFavoriteLogs();
  return new Set(
    logs
      .filter((l) => !type || l.type === type)
      .map((l) => toPrefixedId(l.type, l.info_id)),
  );
}
