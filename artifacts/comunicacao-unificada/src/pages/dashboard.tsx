import {
  useGetDashboardSummary,
  useListDemandas,
  useListInformativos,
  useGetCertidaoStatus,
  useToggleDemandaFavorite,
  useToggleInformativoFavorite,
} from "@workspace/api-client-react";
import { Link } from "wouter";
import {
  Inbox,
  Clock,
  Newspaper,
  Activity,
  Star,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, getSystemColor } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";

// ─── Status badge ────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Vencida: "bg-[#E53935] text-white",
    Pendente: "bg-[#0068AB] text-white",
    Concluída: "bg-[#1B5E20] text-white",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${styles[status] ?? "bg-muted text-muted-foreground"}`}>
      {status}
    </span>
  );
}

// ─── System origin badge ──────────────────────────────────────────────────────
function OrigemBadge({ system }: { system: string }) {
  const colorMap: Record<string, string> = {
    CACO: "text-[#334155]",
    "E-CONTAS": "text-[#1B5E20]",
    INTEGRA: "text-[#005086]",
    SGA: "text-[#5A7295]",
  };
  const color = colorMap[system.toUpperCase()] ?? "text-muted-foreground";
  return <span className={`text-sm font-medium ${color}`}>{system}</span>;
}

// ─── Favorite star button ─────────────────────────────────────────────────────
function FavStar({ active, onClick }: { active?: boolean; onClick: () => void }) {
  return (
    <button
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); onClick(); }}
      className="p-1 rounded hover:bg-accent-100 transition-colors"
      title={active ? "Remover dos favoritos" : "Adicionar aos favoritos"}
    >
      <Star
        className={`w-4 h-4 transition-colors ${active ? "fill-[#CC8B00] text-[#CC8B00]" : "text-[#CCD4E0] hover:text-[#CC8B00]"}`}
      />
    </button>
  );
}

// ─── Metric stat card with top-border accent ──────────────────────────────────
interface StatCardProps {
  title: string;
  value?: number;
  icon: React.ElementType;
  borderColor: string;
  iconBg: string;
  iconColor: string;
  href: string;
  loading: boolean;
}

function StatCard({ title, value, icon: Icon, borderColor, iconBg, iconColor, href, loading }: StatCardProps) {
  return (
    <Link href={href} className="block">
      <div className={`bg-white border border-[#E4E8EF] rounded-lg p-5 hover:shadow-sm transition-shadow border-t-4 ${borderColor}`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-[#5A7295] font-medium mb-2">{title}</p>
            {loading ? (
              <Skeleton className="h-8 w-12" />
            ) : (
              <p className="text-2xl font-bold text-[#1E293B]">{value ?? 0}</p>
            )}
          </div>
          <div className={`p-2 rounded-md ${iconBg}`}>
            <Icon className={`w-5 h-5 ${iconColor}`} />
          </div>
        </div>
      </div>
    </Link>
  );
}

// ─── Dashboard ───────────────────────────────────────────────────────────────
export default function Dashboard() {
  const queryClient = useQueryClient();
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: demandas, isLoading: loadingDemandas } = useListDemandas({});
  const { data: informativos, isLoading: loadingInformativos } = useListInformativos({});
  const { data: certidao, isLoading: loadingCertidao } = useGetCertidaoStatus();
  const toggleDemandaFav = useToggleDemandaFavorite();
  const toggleInfoFav = useToggleInformativoFavorite();

  const pendentesVencidas = (demandas ?? [])
    .filter((d) => d.status === "Pendente" || d.status === "Vencida")
    .slice(0, 5);

  const recentInformativos = (informativos ?? []).slice(0, 3);

  return (
    <div className="px-6 md:px-10 py-6 space-y-6 w-full">

      {/* Page title + breadcrumb */}
      <div>
        <h1 className="text-2xl font-bold text-[#1E293B] mb-2">Central de Comunicação Unificada</h1>
        <span className="inline-flex items-center gap-1.5 bg-informative-100 text-primary px-3 py-1 rounded text-sm font-medium">
          <Inbox className="w-3.5 h-3.5" />
          Visão geral
        </span>
      </div>

      {/* ── Stat cards row ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Demandas vencidas"
          value={summary?.expiredDemandas}
          icon={Clock}
          borderColor="border-t-[#0068AB]"
          iconBg="bg-[#E6F2F9]"
          iconColor="text-[#0068AB]"
          href="/demandas?status=Vencida"
          loading={loadingSummary}
        />
        <StatCard
          title="Demandas pendentes"
          value={summary?.pendingDemandas}
          icon={Inbox}
          borderColor="border-t-[#0068AB]"
          iconBg="bg-[#E6F2F9]"
          iconColor="text-[#0068AB]"
          href="/demandas?status=Pendente"
          loading={loadingSummary}
        />
        <StatCard
          title="Informativos abertos"
          value={summary?.unreadInformativos}
          icon={Newspaper}
          borderColor="border-t-[#CC8B00]"
          iconBg="bg-[#FFEDC2]"
          iconColor="text-[#CC8B00]"
          href="/informativos?read=false"
          loading={loadingSummary}
        />
        <StatCard
          title="Fiscalizações em curso"
          value={summary?.activeFiscalizacoes}
          icon={Activity}
          borderColor="border-t-[#E65100]"
          iconBg="bg-[#FFE0B2]"
          iconColor="text-[#E65100]"
          href="/demandas"
          loading={loadingSummary}
        />

        {/* Certidão Liberatória — special card */}
        <Link href="/certidao" className="block lg:col-span-1 col-span-2">
          <div className="bg-[#E6F4EA] border border-[#C8E6C9] rounded-lg p-4 hover:shadow-sm transition-shadow h-full">
            <div className="flex items-start justify-between gap-2 mb-3">
              <p className="text-sm font-semibold text-[#1B5E20]">Certidão Liberatória</p>
              {loadingCertidao ? (
                <Skeleton className="h-5 w-16" />
              ) : (
                <span className="text-xs font-semibold bg-white text-[#1B5E20] border border-[#C8E6C9] px-2 py-0.5 rounded-full">
                  Pendências {certidao?.pendenciasCount ?? 0}
                </span>
              )}
            </div>
            {loadingCertidao ? (
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-[#1B5E20]">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Válida até {certidao?.validUntil ? formatDate(certidao.validUntil) : "–"}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#1B5E20]">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Apta para nova emissão</span>
                </div>
              </div>
            )}
          </div>
        </Link>
      </div>

      {/* ── Demandas pendentes e vencidas ────────────────────────────────── */}
      <div className="bg-white border border-[#E4E8EF] rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E4E8EF]">
          <h2 className="text-base font-semibold text-[#1E293B]">Demandas pendentes e vencidas</h2>
        </div>

        {loadingDemandas ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : pendentesVencidas.length === 0 ? (
          <div className="p-10 text-center text-[#5A7295] text-sm">
            Nenhuma demanda pendente ou vencida.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E4E8EF] bg-[#F8FAFC]">
                <th className="w-10 px-3 py-3" />
                <th className="px-3 py-3 text-left font-semibold text-[#5A7295]">Origem</th>
                <th className="px-3 py-3 text-left font-semibold text-[#5A7295]">ID</th>
                <th className="px-3 py-3 text-left font-semibold text-[#5A7295]">Título</th>
                <th className="px-3 py-3 text-left font-semibold text-[#5A7295] whitespace-nowrap">Prazo</th>
                <th className="px-3 py-3 text-left font-semibold text-[#5A7295]">Situação</th>
                <th className="px-3 py-3 text-left font-semibold text-[#5A7295]">Ações</th>
              </tr>
            </thead>
            <tbody>
              {pendentesVencidas.map((d, i) => (
                <tr
                  key={d.id}
                  className={`border-b border-[#E4E8EF] hover:bg-[#F8FAFC] transition-colors ${i === pendentesVencidas.length - 1 ? "border-b-0" : ""}`}
                >
                  <td className="px-3 py-3 text-center">
                    <FavStar
                      active={d.favorited}
                      onClick={() => toggleDemandaFav.mutate({ id: d.id }, {
                        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["listDemandas"] }),
                      })}
                    />
                  </td>
                  <td className="px-3 py-3">
                    <OrigemBadge system={d.system} />
                  </td>
                  <td className="px-3 py-3 text-[#5A7295] font-mono">{d.systemId}</td>
                  <td className="px-3 py-3 max-w-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[#1E293B] font-medium truncate">{d.title}</span>
                      {d.unread && (
                        <span className="shrink-0 inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold bg-[#E6F2F9] text-[#0068AB] border border-[#B3E5FC] rounded">
                          Novo
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className={`font-medium ${d.status === "Vencida" ? "text-[#E53935]" : "text-[#334155]"}`}>
                      {formatDate(d.deadline)}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <StatusBadge status={d.status} />
                  </td>
                  <td className="px-3 py-3">
                    <Link
                      href={`/demandas/${d.id}`}
                      className="text-[#0068AB] hover:text-[#005086] font-medium text-sm whitespace-nowrap flex items-center gap-1"
                    >
                      Ver mais <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="px-6 py-3 flex justify-end border-t border-[#E4E8EF]">
          <Link href="/demandas" className="text-[#0068AB] hover:text-[#005086] text-sm font-medium flex items-center gap-1">
            Ver todos <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* ── Informativos ─────────────────────────────────────────────────── */}
      <div className="bg-white border border-[#E4E8EF] rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E4E8EF]">
          <h2 className="text-base font-semibold text-[#1E293B]">Informativos</h2>
        </div>

        {loadingInformativos ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : recentInformativos.length === 0 ? (
          <div className="p-10 text-center text-[#5A7295] text-sm">
            Nenhum informativo disponível.
          </div>
        ) : (
          <div>
            {recentInformativos.map((info, i) => (
              <div
                key={info.id}
                className={`flex items-start gap-3 px-5 py-4 hover:bg-[#F8FAFC] transition-colors ${i < recentInformativos.length - 1 ? "border-b border-[#E4E8EF]" : ""}`}
              >
                <div className="pt-0.5">
                  <FavStar
                    active={info.isFavorite}
                    onClick={() => toggleInfoFav.mutate({ id: info.id }, {
                      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["listInformativos"] }),
                    })}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#1E293B] line-clamp-1">{info.title}</p>
                  <p className="text-xs text-[#5A7295] mt-0.5 line-clamp-1">
                    {formatDate(info.date)} · {info.category}
                  </p>
                </div>
                <Link
                  href={`/informativos/${info.id}`}
                  className="shrink-0 text-[#0068AB] hover:text-[#005086] text-sm font-medium flex items-center gap-1 whitespace-nowrap"
                >
                  Ver mais <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}

        <div className="px-6 py-3 flex justify-end border-t border-[#E4E8EF]">
          <Link href="/informativos" className="text-[#0068AB] hover:text-[#005086] text-sm font-medium flex items-center gap-1">
            Ver todos <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* ── Footer ───────────────────────────────────────────────────────── */}
      <footer className="pt-2 pb-6 text-center space-y-1">
        <p className="text-xs text-[#5A7295]">
          <a href="https://www.tce.pr.gov.br" target="_blank" rel="noreferrer" className="hover:text-primary transition-colors">
            Tribunal de Contas do Estado do Paraná
          </a>
          {" · "}Central de Comunicação Unificada{" · "}v2026.01.1
        </p>
        <p className="text-xs font-semibold text-[#0068AB] tracking-wide uppercase">
          Ambiente de Desenvolvimento
        </p>
      </footer>
    </div>
  );
}
