import type { Demanda } from "@workspace/db";
import { fetchWithRetry, parseBrDateTime, parseBrBoolean } from "./xano-client";
import {
  isInternalApiConfigured,
  listInternalDemandas,
  getInternalDemanda,
} from "./internal-integra";

const INTEGRA_API_URL = "https://x8ki-letl-twmt.n7.xano.io/api:-4ZgJRKq/integra";

/**
 * Raw shape returned by the Integra API hosted on Xano. Field names come
 * directly from the external system (Portuguese abbreviations), so we keep
 * them as-is here and translate into our own `Demanda` shape in `mapIntegraRecordToDemanda`.
 */
interface IntegraRecord {
  id: number | string;
  idDemanda?: string | number | null;
  dsTipoAssunto?: string | null;
  idAssunto?: number | string | null;
  idTipoAssunto?: number | string | null;
  dsAssunto?: string | null;
  dtHrCriacao?: string | null;
  idPessoaEntidade?: string | number | null;
  nmPessoaEntidade?: string | null;
  idMunicipio?: string | number | null;
  flComunicacaoEncerrada?: string | boolean | number | null;
  flSemNecessidadeResposta?: string | boolean | number | null;
  idEntidadeVinculada?: string | number | null;
  idPessoaRemetente?: string | number | null;
  dtInicioPrazo?: string | null;
  nrPrazoDias?: string | number | null;
  dtFimPrazo?: string | null;
  dsMensagem?: string | null;
  dtHrEnvio?: string | null;
  flSolicitacaoPrazo?: string | boolean | number | null;
  flMensagemInformativa?: string | boolean | number | null;
  dtHrPrimeiraVisualizacao?: string | null;
  idPessoaPrimeiraVisualizacao?: string | number | null;
  [key: string]: unknown;
}

let cache: { data: IntegraRecord[]; fetchedAt: number } | null = null;
const CACHE_TTL_MS = 30_000;

async function fetchIntegraRecords(): Promise<IntegraRecord[]> {
  if (cache && Date.now() - cache.fetchedAt < CACHE_TTL_MS) {
    return cache.data;
  }

  const response = await fetchWithRetry(INTEGRA_API_URL);

  if (!response.ok) {
    throw new Error(`Integra API request failed with status ${response.status}`);
  }

  const data = (await response.json()) as IntegraRecord[];
  cache = { data, fetchedAt: Date.now() };
  return data;
}

function deriveStatus(record: IntegraRecord): Demanda["status"] {
  if (parseBrBoolean(record.flComunicacaoEncerrada)) {
    return "Concluída";
  }

  const deadlineIso = parseBrDateTime(record.dtFimPrazo);
  if (deadlineIso) {
    const deadline = new Date(deadlineIso);
    if (!Number.isNaN(deadline.getTime()) && deadline.getTime() < Date.now()) {
      return "Vencida";
    }
  }

  return "Pendente";
}

/** Maps a raw Integra/Xano record into our internal `Demanda` shape, applying a favorited overlay. */
export function mapIntegraRecordToDemanda(
  record: IntegraRecord,
  favoritedIds: Set<string>,
): Demanda {
  // Each row is one message within a demanda's thread (idDemanda groups them),
  // so the row's own `id` is used as the unique key to avoid collisions when a
  // demanda has more than one message exchanged.
  const id = `integra-${record.id}`;

  return {
    id,
    system: "Integra",
    systemId: String(record.idDemanda ?? record.id),
    title: record.dsAssunto || record.dsTipoAssunto || "Sem assunto",
    deadline: parseBrDateTime(record.dtFimPrazo) ?? "",
    status: deriveStatus(record),
    unread: !record.dtHrPrimeiraVisualizacao,
    favorited: favoritedIds.has(id),
    author: record.nmPessoaEntidade || String(record.idPessoaRemetente ?? "") || "—",
    entity:
      record.nmPessoaEntidade || String(record.idEntidadeVinculada ?? "") || "—",
    summary: record.dsMensagem || record.dsAssunto || "",
    channel: null,
    content: record.dsMensagem ?? null,
    dateReceived: parseBrDateTime(record.dtHrEnvio ?? record.dtHrCriacao),
    signatures: null,
    createdAt: new Date(parseBrDateTime(record.dtHrCriacao) ?? Date.now()),
  };
}

/**
 * Fetches and maps all demandas.
 *
 * When INTERNAL_API_URL + ENTITY_CPF are set (on-prem deployment) the request
 * goes to the organisation's own REST API.  Otherwise it falls back to the
 * Xano-hosted copy used during Replit development.
 */
export async function listIntegraDemandas(favoritedIds: Set<string>): Promise<Demanda[]> {
  if (isInternalApiConfigured()) {
    return listInternalDemandas(favoritedIds);
  }
  const records = await fetchIntegraRecords();
  return records.map((record) => mapIntegraRecordToDemanda(record, favoritedIds));
}

/** Fetches a single demanda by its internal id (e.g. `integra-212`). */
export async function getIntegraDemanda(
  id: string,
  favoritedIds: Set<string>,
): Promise<Demanda | undefined> {
  if (isInternalApiConfigured()) {
    return getInternalDemanda(id, favoritedIds);
  }
  const demandas = await listIntegraDemandas(favoritedIds);
  return demandas.find((d) => d.id === id);
}
