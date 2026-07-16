/**
 * Adapter for the TCE-PR internal REST API.
 *
 * Activated when both INTERNAL_API_URL and ENTITY_CPF environment variables
 * are set.  Falls back to the Xano-backed integra.ts adapter otherwise, so
 * the app continues to work in Replit during development without any changes.
 *
 * On-prem VM deployment:
 *   INTERNAL_API_URL=http://10.17.204.85:4000
 *   ENTITY_CPF=27170764768   ← CPF of the logged-in entity
 */

import type { Demanda } from "@workspace/db";

/** Raw shape returned by POST /consulta-integra-cpf/ */
export interface InternalDemandaRecord {
  "CANAL ORIGEM": string;    // e.g. "Integra1477"  → system + systemId
  "TIPO": string;            // e.g. "Solicitação"   → channel
  "TÍTULO": string;          // human-readable title
  "MENSAGEM": string;        // full HTML thread
  "DATA ENVIO": string;      // ISO-8601 datetime of last message sent
  "DATA PARA RESPOSTA": string; // ISO-8601 deadline
  "ENTIDADE REMETENTE": string; // always TCE-PR
  "UNIDADE REMETENTE": string;  // TCE-PR unit (e.g. "4ICE", "CAGE")
  "ENTIDADE DESTINATÁRIA": string; // receiving org
  "STATUS": string;          // "Encerrada" | "Em Andamento" | ...
  "LINK": string;            // deep-link into INTEGRA portal
}

// ---------- helpers ----------------------------------------------------------

/** Strips HTML tags so we can produce a plain-text summary. */
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Parses "Integra1477" → { system: "Integra", systemId: "1477" }.
 * Falls back gracefully for any unexpected format.
 */
function parseCanal(canal: string): { system: string; systemId: string } {
  const match = canal.match(/^([A-Za-z\-]+)(\d+)$/);
  if (match) return { system: match[1], systemId: match[2] };
  return { system: canal, systemId: canal };
}

/** Maps the raw STATUS + deadline into the app's DemandaStatus enum values. */
function deriveStatus(record: InternalDemandaRecord): Demanda["status"] {
  const raw = (record["STATUS"] ?? "").trim();

  if (raw === "Encerrada" || raw === "Concluída") return "Concluída";

  // If the deadline has already passed it becomes "Vencida" regardless of the
  // STATUS string (mirrors the logic in the Xano adapter).
  const deadlineStr = record["DATA PARA RESPOSTA"];
  if (deadlineStr) {
    const deadline = new Date(deadlineStr);
    if (!Number.isNaN(deadline.getTime()) && deadline.getTime() < Date.now()) {
      return "Vencida";
    }
  }

  return "Pendente";
}

// ---------- mapper -----------------------------------------------------------

export function mapInternalRecordToDemanda(
  record: InternalDemandaRecord,
  favoritedIds: Set<string>,
): Demanda {
  const { system, systemId } = parseCanal(record["CANAL ORIGEM"] ?? "");
  const id = `integra-${systemId}`;

  return {
    id,
    system,
    systemId,
    title: record["TÍTULO"] || "Sem título",
    deadline: record["DATA PARA RESPOSTA"] ?? "",
    status: deriveStatus(record),
    unread: false,
    favorited: favoritedIds.has(id),
    author: record["UNIDADE REMETENTE"] || record["ENTIDADE REMETENTE"] || "—",
    entity: record["ENTIDADE DESTINATÁRIA"] || "—",
    // First 300 chars of the HTML thread stripped to plain text
    summary: stripHtml(record["MENSAGEM"] ?? "").slice(0, 300),
    channel: record["TIPO"] ?? null,
    content: record["MENSAGEM"] ?? null,
    dateReceived: record["DATA ENVIO"] ?? null,
    signatures: null,
    createdAt: new Date(record["DATA ENVIO"] ?? Date.now()),
  };
}

// ---------- fetch + cache ----------------------------------------------------

let cache: { data: InternalDemandaRecord[]; fetchedAt: number } | null = null;
const CACHE_TTL_MS = 60_000; // 1 minute

async function fetchRecords(): Promise<InternalDemandaRecord[]> {
  const baseUrl = process.env.INTERNAL_API_URL!;
  const cpf = process.env.ENTITY_CPF!;

  if (cache && Date.now() - cache.fetchedAt < CACHE_TTL_MS) {
    return cache.data;
  }

  const response = await fetch(`${baseUrl}/consulta-integra-cpf/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({ cpf }),
    // Abort if the internal service is unreachable
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    throw new Error(`Internal API returned HTTP ${response.status}`);
  }

  const data = (await response.json()) as InternalDemandaRecord[];
  cache = { data, fetchedAt: Date.now() };
  return data;
}

// ---------- public API -------------------------------------------------------

/** Returns true when both required env vars are present. */
export function isInternalApiConfigured(): boolean {
  return !!(process.env.INTERNAL_API_URL && process.env.ENTITY_CPF);
}

export async function listInternalDemandas(
  favoritedIds: Set<string>,
): Promise<Demanda[]> {
  const records = await fetchRecords();
  return records.map((r) => mapInternalRecordToDemanda(r, favoritedIds));
}

export async function getInternalDemanda(
  id: string,
  favoritedIds: Set<string>,
): Promise<Demanda | undefined> {
  const demandas = await listInternalDemandas(favoritedIds);
  return demandas.find((d) => d.id === id);
}
