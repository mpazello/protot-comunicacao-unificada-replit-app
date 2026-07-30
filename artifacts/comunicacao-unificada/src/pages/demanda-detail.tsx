import { useRoute, useLocation } from "wouter";
import { useGetDemanda, useToggleDemandaFavorite, getGetDemandaQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Star,
  Clock,
  FileText,
  User,
  Building,
  CalendarDays,
  ExternalLink,
  AlertCircle,
  Save,
  Home,
  ChevronRight,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatDateTime } from "@/lib/utils";
import { differenceInDays, parseISO } from "date-fns";

// ─── helpers ──────────────────────────────────────────────────────────────────
function daysRemaining(deadline: string | null | undefined): number | null {
  if (!deadline) return null;
  try {
    return differenceInDays(parseISO(deadline), new Date());
  } catch {
    return null;
  }
}

// ─── Status badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Vencida: "bg-[#E53935] text-white",
    Atrasada: "bg-[#E53935] text-white",
    Pendente: "bg-[#0068AB] text-white",
    Concluída: "bg-[#1B5E20] text-white",
    Respondida: "bg-[#1B5E20] text-white",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold ${styles[status] ?? "bg-[#F1F5F9] text-[#5A7295]"}`}>
      {status}
    </span>
  );
}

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

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function DemandaDetail() {
  const [, params] = useRoute("/demandas/:id");
  const id = params?.id;
  const [, setLocation] = useLocation();

  const { data: demanda, isLoading } = useGetDemanda(id || "", {
    query: { queryKey: getGetDemandaQueryKey(id || ""), enabled: !!id },
  });
  const toggleFavorite = useToggleDemandaFavorite();
  const queryClient = useQueryClient();

  if (isLoading) {
    return (
      <div className="px-6 md:px-10 py-6 space-y-4">
        <Skeleton className="h-6 w-64" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!demanda) {
    return (
      <div className="text-center py-24">
        <h2 className="text-2xl font-bold text-[#1E293B]">Demanda não encontrada</h2>
        <button
          onClick={() => setLocation("/demandas")}
          className="mt-4 text-[#0068AB] hover:text-[#005086] font-medium text-sm"
        >
          Voltar para a lista
        </button>
      </div>
    );
  }

  const handleToggleFavorite = () => {
    toggleFavorite.mutate({ id: demanda.id }, {
      onSuccess: (data) => {
        queryClient.setQueryData([`/api/demandas/${id}`], data);
        queryClient.invalidateQueries({ queryKey: ["/api/demandas"] });
      }
    });
  };

  const isUrgent = demanda.status === "Vencida" || demanda.status === "Atrasada";
  const days = daysRemaining(demanda.deadline);
  const isExpired = days !== null && days < 0;

  return (
    <div className="px-6 md:px-10 py-6 space-y-6 pb-12 fade-in animate-in w-full">
      {/* Breadcrumb navigation */}
      <div className="flex items-center justify-between">
        <nav className="flex items-center gap-1 text-xs text-[#5A7295]">
          <button
            onClick={() => setLocation("/")}
            className="hover:text-[#0068AB] flex items-center gap-1 transition-colors"
          >
            <Home className="w-3 h-3" /> Início
          </button>
          <ChevronRight className="w-3 h-3" />
          <button
            onClick={() => setLocation("/demandas")}
            className="hover:text-[#0068AB] transition-colors"
          >
            Demandas
          </button>
          <ChevronRight className="w-3 h-3" />
          <span className="text-[#334155] font-medium truncate max-w-[200px]">
            {demanda.system} {demanda.systemId}
          </span>
        </nav>
        <button
          onClick={() => setLocation("/demandas")}
          className="flex items-center gap-1.5 text-sm font-medium text-[#5A7295] hover:text-[#1E293B] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </button>
      </div>

      {/* Main card */}
      <div className="bg-white border border-[#E4E8EF] rounded-lg overflow-hidden">
        {/* Gold accent bar */}
        <div className="h-1.5 w-full" style={{ background: "#F0B100" }} />

        {/* Header */}
        <div className="px-6 md:px-8 py-6 border-b border-[#E4E8EF] bg-[#F8FAFC]">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <OrigemBadge system={demanda.system} />
            <span className="text-sm font-mono text-[#5A7295]">#{demanda.systemId}</span>
            <StatusBadge status={demanda.status} />
            {demanda.unread && (
              <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold bg-[#E6F2F9] text-[#0068AB] border border-[#B3E5FC] rounded">
                Novo
              </span>
            )}
          </div>

          <div className="flex items-start justify-between gap-4">
            <h1 className="text-2xl font-bold text-[#1E293B] leading-tight">
              {demanda.title}
            </h1>
            <button
              onClick={handleToggleFavorite}
              className={`shrink-0 p-2 rounded-full border transition-colors ${demanda.favorited ? "border-[#CC8B00] bg-[#FFEDC2]/30 text-[#CC8B00]" : "border-[#E4E8EF] text-[#CCD4E0] hover:text-[#CC8B00] hover:border-[#CC8B00]"}`}
              title={demanda.favorited ? "Remover favorito" : "Adicionar favorito"}
            >
              <Star className={`w-5 h-5 ${demanda.favorited ? "fill-[#CC8B00]" : ""}`} />
            </button>
          </div>

          {demanda.summary && (
            <p className="mt-3 text-[#5A7295] text-base leading-relaxed">
              {demanda.summary}
            </p>
          )}

          {/* Metadata cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-6">
            <div className="flex items-center gap-3 bg-white border border-[#E4E8EF] rounded-lg p-3">
              <div className={`p-2 rounded-md ${isUrgent || isExpired ? "bg-[#FFEBEE]" : "bg-[#E6F2F9]"}`}>
                {isUrgent || isExpired
                  ? <AlertCircle className="w-4 h-4 text-[#E53935]" />
                  : <Clock className="w-4 h-4 text-[#0068AB]" />
                }
              </div>
              <div>
                <p className="text-[10px] text-[#5A7295] font-semibold uppercase tracking-wider">Prazo Final</p>
                <p className={`text-sm font-semibold ${isUrgent || isExpired ? "text-[#E53935]" : "text-[#1E293B]"}`}>
                  {formatDate(demanda.deadline)}
                </p>
                {days !== null && (
                  <p className={`text-[11px] mt-0.5 ${isExpired ? "text-[#E53935]" : "text-[#5A7295]"}`}>
                    {isExpired
                      ? `${Math.abs(days)} dias em atraso`
                      : days === 0
                      ? "vence hoje"
                      : `${days} dias restantes`}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 bg-white border border-[#E4E8EF] rounded-lg p-3">
              <div className="p-2 bg-[#E6F2F9] rounded-md">
                <Building className="w-4 h-4 text-[#0068AB]" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] text-[#5A7295] font-semibold uppercase tracking-wider">Entidade</p>
                <p className="text-sm font-semibold text-[#1E293B] truncate" title={demanda.entity}>{demanda.entity}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-white border border-[#E4E8EF] rounded-lg p-3">
              <div className="p-2 bg-[#E6F2F9] rounded-md">
                <User className="w-4 h-4 text-[#0068AB]" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] text-[#5A7295] font-semibold uppercase tracking-wider">Autor</p>
                <p className="text-sm font-semibold text-[#1E293B] truncate" title={demanda.author}>{demanda.author}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 md:px-8 py-6">
          <h3 className="text-sm font-semibold text-[#5A7295] uppercase tracking-wider flex items-center gap-2 mb-4">
            <FileText className="w-4 h-4 text-[#0068AB]" />
            Conteúdo da Demanda
          </h3>

          {demanda.content ? (
            <div className="bg-[#F8FAFC] border border-[#E4E8EF] rounded-lg p-6 whitespace-pre-wrap font-serif leading-relaxed text-[15px] text-[#1E293B]">
              {demanda.content}
            </div>
          ) : (
            <p className="text-[#5A7295] italic text-sm">Conteúdo não disponível.</p>
          )}

          {demanda.signatures && demanda.signatures.length > 0 && (
            <div className="mt-10 pt-6 border-t border-[#E4E8EF]">
              <h4 className="text-xs font-semibold text-[#5A7295] uppercase tracking-wider mb-4">Assinaturas</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {demanda.signatures.map((sig, i) => (
                  <div key={i} className="flex gap-3 items-start">
                    <div className="w-0.5 h-full bg-[#E4E8EF] rounded-full self-stretch" />
                    <div>
                      <p className="text-sm font-semibold text-[#1E293B]">{sig.name}</p>
                      <p className="text-xs text-[#5A7295]">{sig.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 md:px-8 py-4 bg-[#F8FAFC] border-t border-[#E4E8EF] flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs text-[#5A7295] flex items-center gap-1.5">
            <CalendarDays className="w-3.5 h-3.5" />
            Recebido em {formatDateTime(demanda.dateReceived)}
            {demanda.channel && ` via ${demanda.channel}`}
          </div>

          <div className="flex items-center gap-2">
            <button className="inline-flex items-center gap-2 px-4 py-2 bg-[#0068AB] text-white text-sm font-semibold rounded hover:bg-[#005086] transition-colors">
              <Save className="w-4 h-4" />
              Salvar Demanda
            </button>
            <a
              href="#"
              className="inline-flex items-center gap-2 px-4 py-2 rounded border border-[#0068AB] text-[#0068AB] hover:bg-[#E6F2F9] text-sm font-medium transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              Ver no {demanda.system}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
