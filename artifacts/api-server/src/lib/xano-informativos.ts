import type { Informativo } from "@workspace/db";
import { fetchWithRetry, parseBrDateTime } from "./xano-client";

const INFORMATIVOS_API_URL =
  "https://x8ki-letl-twmt.n7.xano.io/api:LMe1w_DC/levantamento_caco_simp_mala";

/** Raw shape returned by the "levantamento_caco_simp_mala" table on Xano. */
interface XanoInformativoRecord {
  id: number | string;
  CACO?: string | null;
  TIPO?: string | null;
  nr_CACO?: number | string | null;
  UNIDADE?: string | null;
  DEMANDANTE?: string | null;
  DEMANDADO?: string | null;
  DATA_DE_CRIACAO?: string | null;
  ANO?: number | null;
  MES?: number | null;
  DIAS_EM_ABERTO?: number | null;
  DESCRICAO_DA_DEMANDA?: string | null;
  RESPONSAVEL_PELA_ABERTURA?: string | null;
  INTERLOCUTOR_ATUAL?: string | null;
  TEXTO_CONCLUSAO_DEMANDA?: string | null;
  STATUS?: string | null;
  ABRIR_CACO?: string | null;
  [key: string]: unknown;
}

let cache: { data: XanoInformativoRecord[]; fetchedAt: number } | null = null;
const CACHE_TTL_MS = 30_000;

async function fetchXanoInformativos(): Promise<XanoInformativoRecord[]> {
  if (cache && Date.now() - cache.fetchedAt < CACHE_TTL_MS) {
    return cache.data;
  }

  const response = await fetchWithRetry(INFORMATIVOS_API_URL);
  if (!response.ok) {
    throw new Error(`Informativos API request failed with status ${response.status}`);
  }

  const data = (await response.json()) as XanoInformativoRecord[];
  // The Xano table also contains leftover placeholder/seed rows (randomly
  // generated word pairs instead of real demand text) mixed in with real
  // records. Real rows always have a well-formed "dd/MM/yyyy HH:mm" creation
  // date, so that's used as the signal to filter the placeholder rows out.
  const realDateRe = /^\d{2}\/\d{2}\/\d{4}/;
  const filtered = data.filter((record) => realDateRe.test(record.DATA_DE_CRIACAO ?? ""));
  cache = { data: filtered, fetchedAt: Date.now() };
  return filtered;
}

/** Extracts a short title from the (long, free-form) demand description text. */
function extractTitle(description: string | null | undefined): string {
  if (!description) return "Sem assunto";
  const firstLine = description
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line.length > 0);
  return firstLine ? firstLine.slice(0, 180) : "Sem assunto";
}

export function mapXanoRecordToInformativo(
  record: XanoInformativoRecord,
  readIds: Set<string>,
  favoritedIds: Set<string>,
): Informativo {
  const id = `xano-info-${record.id}`;

  return {
    id,
    system: record.TIPO || "Mala Direta",
    systemId: String(record.nr_CACO ?? record.id),
    title: extractTitle(record.DESCRICAO_DA_DEMANDA),
    date: parseBrDateTime(record.DATA_DE_CRIACAO) ?? "",
    read: readIds.has(id),
    category: record.UNIDADE || record.TIPO || "Geral",
    content: record.DESCRICAO_DA_DEMANDA?.trim() || "",
    isFavorite: favoritedIds.has(id),
    unidade: record.UNIDADE ?? null,
    demandante: record.DEMANDANTE ?? null,
    demandado: record.DEMANDADO ?? null,
    responsavelAbertura: record.RESPONSAVEL_PELA_ABERTURA ?? null,
    textoConclusao: record.TEXTO_CONCLUSAO_DEMANDA?.trim() || null,
    linkOrigem: record.ABRIR_CACO ?? null,
    createdAt: new Date(parseBrDateTime(record.DATA_DE_CRIACAO) ?? Date.now()),
  };
}

export async function listXanoInformativos(
  readIds: Set<string>,
  favoritedIds: Set<string>,
): Promise<Informativo[]> {
  const records = await fetchXanoInformativos();
  return records.map((record) => mapXanoRecordToInformativo(record, readIds, favoritedIds));
}

export async function getXanoInformativo(
  id: string,
  readIds: Set<string>,
  favoritedIds: Set<string>,
): Promise<Informativo | undefined> {
  const informativos = await listXanoInformativos(readIds, favoritedIds);
  return informativos.find((i) => i.id === id);
}
