import { useRoute, useLocation } from "wouter";
import {
  useGetInformativo,
  useMarkInformativoRead,
  useMarkInformativoUnread,
  useToggleInformativoFavorite,
  getGetInformativoQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import {
  ArrowLeft,
  Star,
  CalendarDays,
  FileText,
  Building,
  Tag,
  ExternalLink,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/utils";

// ─── System origin badge ──────────────────────────────────────────────────────
function OrigemBadge({ system }: { system: string }) {
  const colorMap: Record<string, string> = {
    CACO: "bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]",
    "E-CONTAS": "bg-[#E8F5E9] text-[#1B5E20] border-[#C8E6C9]",
    INTEGRA: "bg-[#E6F2F9] text-[#005086] border-[#B3D9F0]",
    SGA: "bg-[#F1F5F9] text-[#5A7295] border-[#CBD5E1]",
  };
  const style = colorMap[system.toUpperCase()] ?? "bg-[#F1F5F9] text-[#5A7295] border-[#CBD5E1]";
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded border text-xs font-semibold font-mono ${style}`}>
      {system}
    </span>
  );
}

export default function InformativoDetail() {
  const [, params] = useRoute("/informativos/:id");
  const id = params?.id;
  const [, setLocation] = useLocation();

  const { data: info, isLoading } = useGetInformativo(id || "", { query: { queryKey: getGetInformativoQueryKey(id || ""), enabled: !!id } });
  const toggleFavorite = useToggleInformativoFavorite();
  const markRead = useMarkInformativoRead();
  const markUnread = useMarkInformativoUnread();
  const queryClient = useQueryClient();

  const markedReadRef = useRef<string | null>(null);

  useEffect(() => {
    if (info && !info.read && markedReadRef.current !== info.id) {
      markedReadRef.current = info.id;
      markRead.mutate({ id: info.id }, {
        onSuccess: (data) => {
          queryClient.setQueryData([`/api/informativos/${id}`], data);
          queryClient.invalidateQueries({ queryKey: ["/api/informativos"] });
          queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
          queryClient.invalidateQueries({ queryKey: ["/api/read-logs"] });
        }
      });
    }
  }, [info, markRead, queryClient, id]);

  if (isLoading) {
    return (
      <div className="px-6 md:px-10 py-6 space-y-4">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!info) {
    return (
      <div className="text-center py-24">
        <h2 className="text-2xl font-bold text-[#1E293B]">Informativo não encontrado</h2>
        <button
          onClick={() => setLocation("/informativos")}
          className="mt-4 text-[#0068AB] hover:text-[#005086] font-medium text-sm"
        >
          Voltar para a lista
        </button>
      </div>
    );
  }

  const handleToggleFavorite = () => {
    toggleFavorite.mutate({ id: info.id }, {
      onSuccess: (data) => {
        queryClient.setQueryData([`/api/informativos/${id}`], data);
        queryClient.invalidateQueries({ queryKey: ["/api/informativos"] });
      }
    });
  };

  const handleMarkUnread = () => {
    markUnread.mutate({ id: info.id }, {
      onSuccess: (data) => {
        queryClient.setQueryData([`/api/informativos/${id}`], data);
        queryClient.invalidateQueries({ queryKey: ["/api/informativos"] });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
        queryClient.invalidateQueries({ queryKey: ["/api/read-logs"] });
      }
    });
  };

  return (
    <div className="px-6 md:px-10 py-6 space-y-6 pb-12 fade-in animate-in w-full">
      {/* Back navigation */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setLocation("/informativos")}
          className="flex items-center gap-1.5 text-[#5A7295] hover:text-[#1E293B] text-sm font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Informativos
        </button>
        <span className="text-[#CCD4E0]">/</span>
        <span className="text-sm text-[#1E293B] font-medium truncate max-w-xs">{info.title}</span>
      </div>

      {/* Main card */}
      <div className="bg-white border border-[#E4E8EF] rounded-lg overflow-hidden">
        {/* Header */}
        <div className="px-6 md:px-8 py-6 border-b border-[#E4E8EF] bg-[#F8FAFC]">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <OrigemBadge system={info.system} />
            {info.systemId && (
              <span className="text-sm font-mono text-[#5A7295]">#{info.systemId}</span>
            )}
            {info.read && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#E8F5E9] text-[#1B5E20] border border-[#C8E6C9] text-xs font-semibold">
                <CheckCircle2 className="w-3 h-3" />
                Lido
              </span>
            )}
          </div>

          <div className="flex items-start justify-between gap-4">
            <h1 className="text-2xl font-bold text-[#1E293B] leading-tight">
              {info.title}
            </h1>
            <button
              onClick={handleToggleFavorite}
              className={`shrink-0 p-2 rounded-full border transition-colors ${info.isFavorite ? "border-[#CC8B00] bg-[#FFEDC2]/30 text-[#CC8B00]" : "border-[#E4E8EF] text-[#CCD4E0] hover:text-[#CC8B00] hover:border-[#CC8B00]"}`}
              title={info.isFavorite ? "Remover favorito" : "Adicionar favorito"}
            >
              <Star className={`w-5 h-5 ${info.isFavorite ? "fill-[#CC8B00]" : ""}`} />
            </button>
          </div>

          {/* Metadata pills */}
          <div className="flex flex-wrap items-center gap-2 mt-5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#5A7295] bg-white border border-[#E4E8EF] px-3 py-1.5 rounded-full shadow-sm">
              <CalendarDays className="w-3.5 h-3.5 text-[#0068AB]" />
              Publicado em {formatDate(info.date)}
            </div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#5A7295] bg-white border border-[#E4E8EF] px-3 py-1.5 rounded-full shadow-sm">
              <Tag className="w-3.5 h-3.5 text-[#0068AB]" />
              {info.category}
            </div>
            {info.unidade && (
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#5A7295] bg-white border border-[#E4E8EF] px-3 py-1.5 rounded-full shadow-sm">
                <Building className="w-3.5 h-3.5 text-[#0068AB]" />
                {info.unidade}
              </div>
            )}
            {info.read && (
              <button
                onClick={handleMarkUnread}
                className="flex items-center gap-1.5 text-xs font-medium text-[#5A7295] hover:text-[#1E293B] bg-white border border-[#E4E8EF] px-3 py-1.5 rounded-full shadow-sm transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Marcar como não lido
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="px-6 md:px-8 py-6">
          <h3 className="text-sm font-semibold text-[#5A7295] uppercase tracking-wider flex items-center gap-2 mb-4">
            <FileText className="w-4 h-4 text-[#0068AB]" />
            Comunicado
          </h3>

          <div className="text-[15px] leading-relaxed text-[#1E293B] whitespace-pre-wrap">
            {info.content}
          </div>

          {info.textoConclusao && (
            <div className="mt-8 p-4 bg-[#F8FAFC] border-l-4 border-[#0068AB] rounded-r-lg italic text-[#5A7295] text-sm leading-relaxed">
              {info.textoConclusao}
            </div>
          )}
        </div>

        {/* Footer with parties and link */}
        {(info.demandante || info.demandado || info.responsavelAbertura || info.linkOrigem) && (
          <div className="px-6 md:px-8 py-5 bg-[#F8FAFC] border-t border-[#E4E8EF] flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5">
              {info.demandante && (
                <p className="text-sm text-[#334155]">
                  <span className="font-semibold text-[#5A7295] mr-2">Demandante:</span>
                  {info.demandante}
                </p>
              )}
              {info.demandado && (
                <p className="text-sm text-[#334155]">
                  <span className="font-semibold text-[#5A7295] mr-2">Demandado:</span>
                  {info.demandado}
                </p>
              )}
              {info.responsavelAbertura && (
                <p className="text-sm text-[#334155]">
                  <span className="font-semibold text-[#5A7295] mr-2">Responsável:</span>
                  {info.responsavelAbertura}
                </p>
              )}
            </div>

            {info.linkOrigem && (
              <a
                href={info.linkOrigem}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#0068AB] text-white hover:bg-[#005086] text-sm font-medium transition-colors"
              >
                Acessar Documento Original
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
