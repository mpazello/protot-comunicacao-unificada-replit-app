/**
 * Test fixtures typed against the generated OpenAPI schemas.
 *
 * Using the generated TypeScript types here is intentional: if the OpenAPI
 * spec renames or removes a required field, the codegen step updates the
 * types in @workspace/api-client-react, TypeScript compilation of this file
 * fails, and the CI pipeline catches the mismatch before it reaches production.
 */
import type {
  User,
  Demanda,
  Informativo,
  DashboardSummary,
  CertidaoStatus,
  HealthStatus,
} from "@workspace/api-client-react";

export const mockUser: User = {
  id: "user-1",
  name: "Maria Oliveira",
  org: "TCE-PR",
  cpf: "12345678901",
  avatarUrl: null,
};

export const mockDemanda: Demanda = {
  id: "demanda-1",
  system: "INTEGRA",
  systemId: "INT-001",
  title: "Análise de Prestação de Contas",
  deadline: "2026-08-15",
  status: "Pendente",
  unread: true,
  favorited: false,
  author: "Dep. Fiscalização",
  entity: "Prefeitura de Curitiba",
  summary: "Verificação das contas do exercício de 2025.",
  channel: "Portal INTEGRA",
  content: "<p>Prezado gestor,<br/>Solicita-se a prestação de contas...</p>",
  dateReceived: "2026-07-01",
  signatures: [{ name: "Carlos Mendes", role: "Auditor Fiscal" }],
};

export const mockDemandaVencida: Demanda = {
  id: "demanda-2",
  system: "TCE",
  systemId: "TCE-999",
  title: "Solicitação Vencida de Documentos",
  deadline: "2026-06-01",
  status: "Vencida",
  unread: false,
  favorited: true,
  author: "Dep. Auditoria",
  entity: "Prefeitura de Londrina",
  summary: "Envio de documentação contábil pendente.",
  channel: null,
  content: null,
  dateReceived: null,
  signatures: null,
};

export const mockInformativo: Informativo = {
  id: "info-1",
  system: "XANO",
  systemId: "XANO-100",
  title: "Circular nº 42/2026 – Novas Diretrizes de Fiscalização",
  date: "2026-07-20",
  read: false,
  category: "Circular",
  content: "<p>Em cumprimento às Normas Brasileiras de Auditoria...</p>",
  isFavorite: false,
  unidade: "Unidade de Controle Externo",
  demandante: null,
  demandado: null,
  responsavelAbertura: "Ana Souza",
  textoConclusao: null,
  linkOrigem: "https://tce.pr.gov.br/circulares/42",
};

export const mockDashboardSummary: DashboardSummary = {
  pendingDemandas: 5,
  expiredDemandas: 2,
  unreadInformativos: 8,
  activeFiscalizacoes: 3,
};

export const mockCertidaoStatus: CertidaoStatus = {
  valid: true,
  validUntil: "2026-12-31",
  statusLabel: "Liberada",
  pendenciasCount: 0,
};

export const mockCertidaoStatusIrregular: CertidaoStatus = {
  valid: false,
  validUntil: "2026-07-01",
  statusLabel: "Irregular – pendências ativas",
  pendenciasCount: 3,
};

export const mockHealthStatus: HealthStatus = {
  status: "ok",
};
