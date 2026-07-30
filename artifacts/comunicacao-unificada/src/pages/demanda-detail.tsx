import { useRoute, useLocation } from "wouter";
import { useGetDemanda, useToggleDemandaFavorite, getGetDemandaQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Star,
  Clock,
  User,
  MapPin,
  CalendarDays,
  Save,
  ExternalLink,
  Home,
  ChevronRight,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/utils";
import { differenceInDays, parseISO } from "date-fns";

// ─── helpers ─────────────────────────────────────────────────────────────────

function daysRemaining(deadline: string | null | undefined): number | null {
  if (!deadline) return null;
  try {
    return differenceInDays(parseISO(deadline), new Date());
  } catch {
    return null;
  }
}

function Pill({
  children,
  color = "gray",
}: {
  children: React.ReactNode;
  color?: "gray" | "blue" | "green" | "amber" | "outline-blue";
}) {
  const styles: Record<string, string> = {
    gray: "bg-[#F1F5F9] text-[#475569] border border-[#CBD5E1]",
    blue: "bg-[#E6F2F9] text-[#0068AB] border border-[#B3D9F0]",
    green: "bg-[#E6F4EA] text-[#1B5E20] border border-[#C8E6C9]",
    amber: "bg-[#FFF8E1] text-[#7B5800] border border-[#FFE082]",
    "outline-blue": "bg-white text-[#0068AB] border border-[#0068AB]",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold ${styles[color]}`}
    >
      {children}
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

  const handleToggleFavorite = () => {
    if (!demanda) return;
    toggleFavorite.mutate({ id: demanda.id }, {
      onSuccess: (data) => {
        queryClient.setQueryData([`/api/demandas/${id}`], data);
        queryClient.invalidateQueries({ queryKey: ["/api/demandas"] });
      },
    });
  };

  // ── Loading ────────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="px-6 md:px-10 py-6 space-y-4">
        <Skeleton className="h-6 w-64" />
        <Skeleton className="h-2 w-full" />
        <Skeleton className="h-8 w-96" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!demanda) {
    return (
      <div className="px-6 md:px-10 py-12 text-center text-[#5A7295]">
        <p className="text-lg font-semibold mb-4">Demanda não encontrada.</p>
        <button
          onClick={() => setLocation("/demandas")}
          className="text-[#0068AB] hover:underline text-sm font-medium"
        >
          ← Voltar para a lista
        </button>
      </div>
    );
  }

  const days = daysRemaining(demanda.deadline);
  const isExpired = days !== null && days < 0;
  const isVencida = demanda.status === "Vencida";

  return (
    <div className="px-6 md:px-10 py-6 space-y-0 w-full">
      {/* ── Page header ───────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h1 className="text-lg md:text-xl font-bold text-[#005086] uppercase tracking-wide">
            Central de Comunicação Unificada
          </h1>
          {/* breadcrumb */}
          <nav className="flex items-center gap-1 text-xs text-[#5A7295] mt-1">
            <button
              onClick={() => setLocation("/")}
              className="hover:text-[#0068AB] flex items-center gap-1"
            >
              <Home className="w-3 h-3" /> Início
            </button>
            <ChevronRight className="w-3 h-3" />
            <button
              onClick={() => setLocation("/demandas")}
              className="hover:text-[#0068AB]"
            >
              Demandas
            </button>
            <ChevronRight className="w-3 h-3" />
            <span className="text-[#334155] font-medium">
              {demanda.system} {demanda.systemId}
            </span>
          </nav>
        </div>
        <button
          onClick={() => setLocation("/demandas")}
          className="flex items-center gap-1.5 text-sm font-medium text-[#334155] border border-[#CCD4E0] px-3 py-1.5 rounded hover:bg-[#F1F5F9] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar
        </button>
      </div>

      {/* ── Card ──────────────────────────────────────────────────────────── */}
      <div className="bg-white border border-[#E4E8EF] rounded-lg overflow-hidden">
        {/* gold accent bar — Figma token #F0B100 */}
        <div className="h-1.5 w-full" style={{ background: "#F0B100" }} />

        <div className="px-6 md:px-8 py-6 space-y-5">
          {/* ── Badges row ────────────────────────────────────────────────── */}
          <div className="flex flex-wrap items-center gap-2">
            <Pill color="gray">
              <span className="font-mono">
                {demanda.system} {demanda.systemId}
              </span>
            </Pill>

            {demanda.status === "Pendente" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold bg-[#FFF8E6] text-[#F0B100] border border-[#FFE082]">
                Em Andamento
              </span>
            )}
            {demanda.status === "Vencida" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold bg-[#FEE2E2] text-[#E53935] border border-[#FECACA]">
                Vencida
              </span>
            )}
            {demanda.status === "Concluída" && <Pill color="green">Concluída</Pill>}

            {!isExpired && <Pill color="green">Vigente</Pill>}
            {!isVencida && <Pill color="outline-blue">Pode ser salva</Pill>}

            <Pill color="gray">{demanda.system}</Pill>

            <button
              onClick={handleToggleFavorite}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold border transition-colors
                ${demanda.favorited
                  ? "bg-[#FFF8E1] text-[#7B5800] border-[#FFE082]"
                  : "bg-white text-[#5A7295] border-[#CCD4E0] hover:border-[#FFE082] hover:text-[#7B5800]"
                }`}
            >
              <Star
                className={`w-3.5 h-3.5 ${demanda.favorited ? "fill-[#CC8B00] text-[#CC8B00]" : ""}`}
              />
              Favorito
            </button>
          </div>

          {/* ── Title ─────────────────────────────────────────────────────── */}
          <h2 className="text-xl md:text-2xl font-bold text-[#1E293B] leading-snug">
            {demanda.title}
          </h2>

          {/* ── Info grid ─────────────────────────────────────────────────── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-0 border border-[#E4E8EF] rounded-lg overflow-hidden">
            {/* Requerente */}
            <div className="flex items-start gap-3 p-4 border-b border-[#E4E8EF] md:border-r">
              <User className="w-4 h-4 text-[#5A7295] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-[#5A7295] font-medium mb-0.5">Requerente</p>
                <p className="text-sm font-semibold text-[#1E293B]">{demanda.author}</p>
              </div>
            </div>

            {/* Setor Responsável */}
            <div className="flex items-start gap-3 p-4 border-b border-[#E4E8EF]">
              <MapPin className="w-4 h-4 text-[#5A7295] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-[#5A7295] font-medium mb-0.5">Setor Responsável</p>
                <p className="text-sm font-semibold text-[#1E293B]">{demanda.entity}</p>
              </div>
            </div>

            {/* Prazo Final */}
            <div className="flex items-start gap-3 p-4 md:border-r border-[#E4E8EF]">
              <Clock className="w-4 h-4 text-[#5A7295] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-[#5A7295] font-medium mb-0.5">Prazo Final</p>
                <p className={`text-sm font-semibold ${isExpired ? "text-[#E53935]" : "text-[#1E293B]"}`}>
                  {demanda.deadline ? formatDate(demanda.deadline) : "–"}
                  {days !== null && (
                    <>
                      {" — "}
                      {isExpired
                        ? `${Math.abs(days)} dias em atraso`
                        : days === 0
                        ? "vence hoje"
                        : `${days} dias restantes`}
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Data de Ingresso */}
            <div className="flex items-start gap-3 p-4">
              <CalendarDays className="w-4 h-4 text-[#5A7295] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-[#5A7295] font-medium mb-0.5">Data de Ingresso</p>
                <p className="text-sm font-semibold text-[#1E293B]">
                  {demanda.dateReceived ? formatDate(demanda.dateReceived) : "–"}
                </p>
              </div>
            </div>
          </div>

          {/* ── Descrição ─────────────────────────────────────────────────── */}
          <div>
            <h3 className="text-sm font-bold text-[#1E293B] mb-3">Descrição da Demanda</h3>
            <p className="text-sm text-[#334155] leading-relaxed">
              {demanda.content || demanda.summary || "Conteúdo não disponível."}
            </p>
          </div>

          {/* ── Assinaturas ───────────────────────────────────────────────── */}
          {demanda.signatures && demanda.signatures.length > 0 && (
            <div className="pt-4 border-t border-[#E4E8EF]">
              <h3 className="text-xs font-bold text-[#5A7295] uppercase tracking-wider mb-3">
                Assinaturas
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {demanda.signatures.map((sig, i) => (
                  <div key={i} className="flex gap-2">
                    <div className="w-0.5 h-full bg-[#CCD4E0] rounded-full shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#1E293B]">{sig.name}</p>
                      <p className="text-xs text-[#5A7295]">{sig.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Action buttons ────────────────────────────────────────────── */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E4E8EF]">
            <div className="flex gap-2">
              <button className="flex items-center gap-2 px-4 py-2 bg-[#0068AB] text-white text-sm font-semibold rounded hover:bg-[#005086] transition-colors">
                <Save className="w-4 h-4" />
                Salvar Demanda
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-white text-[#0068AB] border border-[#0068AB] text-sm font-semibold rounded hover:bg-[#E6F2F9] transition-colors">
                <ExternalLink className="w-4 h-4" />
                Abrir demanda no {demanda.system}
              </button>
            </div>
            <button
              onClick={() => setLocation("/demandas")}
              className="text-sm font-medium text-[#5A7295] hover:text-[#0068AB] flex items-center gap-1 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Voltar para lista
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
