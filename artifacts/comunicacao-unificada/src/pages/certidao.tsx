import { useGetCertidaoStatus, useListPendencias } from "@workspace/api-client-react";
import { Link } from "wouter";
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  ArrowLeft,
  FileCheck,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/utils";
import tceprLogo from "@/assets/tcepr-logo.jpg";

export default function Certidao() {
  const { data: status, isLoading: loadingStatus, refetch, isFetching } = useGetCertidaoStatus();
  const { data: pendencias, isLoading: loadingPendencias } = useListPendencias();

  const isValid = status?.valid ?? false;

  return (
    <div className="px-6 md:px-10 py-6 space-y-6 w-full max-w-5xl">

      {/* ── Page header ─────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[#0068AB] hover:text-[#005086] text-sm font-medium mb-3 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Voltar à visão geral
          </Link>
          <h1 className="text-2xl font-bold text-[#1E293B]">Certidão Liberatória</h1>
          <span className="inline-flex items-center gap-1.5 bg-[#E6F4EA] text-[#1B5E20] px-3 py-1 rounded text-sm font-medium mt-2">
            <FileCheck className="w-3.5 h-3.5" />
            Regularidade fiscal perante o TCE-PR
          </span>
        </div>

        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#0068AB] border border-[#B3D4EC] bg-white rounded-md hover:bg-[#E6F2F9] disabled:opacity-60 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
          Atualizar
        </button>
      </div>

      {/* ── Status card ─────────────────────────────────────────────────── */}
      {loadingStatus ? (
        <div className="bg-white border border-[#E4E8EF] rounded-lg p-8">
          <div className="flex items-center gap-6">
            <Skeleton className="w-20 h-20 rounded-lg shrink-0" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-5 w-56" />
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-10 w-44 mt-2" />
            </div>
          </div>
        </div>
      ) : status ? (
        <div
          className={`rounded-lg border p-8 relative overflow-hidden ${
            isValid
              ? "bg-[#E6F4EA] border-[#C8E6C9]"
              : "bg-[#FFF3F3] border-[#FFCDD2]"
          }`}
        >
          {/* Large watermark icon */}
          <div className="absolute right-6 top-6 opacity-[0.08] pointer-events-none">
            {isValid ? (
              <ShieldCheck className="w-40 h-40 text-[#1B5E20]" />
            ) : (
              <ShieldAlert className="w-40 h-40 text-[#E53935]" />
            )}
          </div>

          <div className="relative flex flex-col sm:flex-row items-start gap-6">
            {/* TCE-PR logo */}
            <div className="w-20 h-20 bg-white rounded-lg shadow-sm border border-[#E4E8EF] p-2 shrink-0">
              <img
                src={tceprLogo}
                alt="TCE-PR"
                className="w-full h-full object-contain rounded"
              />
            </div>

            {/* Status info */}
            <div className="flex-1">
              {/* Status pill */}
              <div
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold border bg-white shadow-sm mb-3 ${
                  isValid
                    ? "text-[#1B5E20] border-[#C8E6C9]"
                    : "text-[#B71C1C] border-[#FFCDD2]"
                }`}
              >
                {isValid ? (
                  <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-[#E53935]" />
                )}
                {isValid ? "REGULAR" : "IRREGULAR"}
              </div>

              <h2
                className={`text-xl font-bold mb-1 ${
                  isValid ? "text-[#1B5E20]" : "text-[#B71C1C]"
                }`}
              >
                {status.statusLabel}
              </h2>

              <div
                className={`flex items-center gap-2 text-sm mb-1 ${
                  isValid ? "text-[#2E7D32]" : "text-[#C62828]"
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Válida até:{" "}
                  <strong>{formatDate(status.validUntil)}</strong>
                </span>
              </div>

              {isValid && (
                <div className="flex items-center gap-2 text-sm text-[#2E7D32] mb-4">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Apta para nova emissão</span>
                </div>
              )}

              {!isValid && status.pendenciasCount > 0 && (
                <div className="flex items-center gap-2 text-sm text-[#C62828] mb-4">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    {status.pendenciasCount}{" "}
                    {status.pendenciasCount === 1
                      ? "pendência bloqueante"
                      : "pendências bloqueantes"}
                  </span>
                </div>
              )}

              <a
                href="https://www.tce.pr.gov.br/para-o-fiscalizado/servicos/certidoes/certidao-liberatoria/"
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-semibold text-white transition-colors ${
                  isValid
                    ? "bg-[#2E7D32] hover:bg-[#1B5E20]"
                    : "bg-[#E53935] hover:bg-[#C62828]"
                }`}
              >
                Emitir Certidão
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      ) : null}

      {/* ── Pendências section (only when irregular) ─────────────────────── */}
      {status && !status.valid && (
        <div className="bg-white border border-[#E4E8EF] rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E4E8EF] flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#1E293B] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#E53935]" />
                Pendências ativas
              </h2>
              <p className="text-xs text-[#5A7295] mt-0.5">
                Regularize os itens abaixo para habilitar a emissão da certidão.
              </p>
            </div>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FFF3F3] text-[#B71C1C] border border-[#FFCDD2]">
              {status.pendenciasCount}{" "}
              {status.pendenciasCount === 1 ? "item" : "itens"}
            </span>
          </div>

          {loadingPendencias ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : pendencias && pendencias.length > 0 ? (
            <ul className="divide-y divide-[#E4E8EF]">
              {pendencias.map((pend, i) => (
                <li
                  key={pend.id}
                  className="flex items-center gap-3 px-6 py-4 hover:bg-[#F8FAFC] transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-[#FFF3F3] border border-[#FFCDD2] flex items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold text-[#E53935]">{i + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#1E293B]">{pend.title}</p>
                  </div>
                  <a
                    href="https://www.tce.pr.gov.br"
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 text-[#0068AB] hover:text-[#005086] text-sm font-medium flex items-center gap-1 whitespace-nowrap transition-colors"
                  >
                    Regularizar
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-10 text-center text-[#5A7295] text-sm">
              Nenhuma pendência encontrada.
            </div>
          )}
        </div>
      )}

      {/* ── No pendencies when valid ─────────────────────────────────────── */}
      {status && status.valid && (
        <div className="bg-white border border-[#E4E8EF] rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E4E8EF]">
            <h2 className="text-base font-semibold text-[#1E293B] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
              Situação das pendências
            </h2>
          </div>
          <div className="p-10 flex flex-col items-center gap-3 text-center">
            <div className="w-14 h-14 rounded-full bg-[#E6F4EA] flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7 text-[#2E7D32]" />
            </div>
            <p className="text-sm font-semibold text-[#1B5E20]">
              Nenhuma pendência bloqueante
            </p>
            <p className="text-xs text-[#5A7295] max-w-xs">
              O município está regular perante o TCE-PR e apto para emissão de nova certidão.
            </p>
          </div>
        </div>
      )}

      {/* ── Info footer ─────────────────────────────────────────────────── */}
      <p className="text-xs text-[#5A7295] text-center pb-4">
        As informações de regularidade são fornecidas pelo sistema do{" "}
        <a
          href="https://www.tce.pr.gov.br"
          target="_blank"
          rel="noreferrer"
          className="text-[#0068AB] hover:underline"
        >
          Tribunal de Contas do Estado do Paraná
        </a>
        . Em caso de dúvidas, entre em contato com o TCE-PR.
      </p>
    </div>
  );
}
