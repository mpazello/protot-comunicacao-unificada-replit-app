import { useState, useMemo } from "react";
import { useListDemandas, useToggleDemandaFavorite, Demanda } from "@workspace/api-client-react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  Search,
  Filter,
  Star,
  Clock,
  Inbox,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${styles[status] ?? "bg-[#F1F5F9] text-[#5A7295]"}`}>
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
  const color = colorMap[system.toUpperCase()] ?? "text-[#5A7295]";
  return <span className={`text-sm font-medium ${color}`}>{system}</span>;
}

// ─── Favorite star button ─────────────────────────────────────────────────────
function FavStar({ active, onClick }: { active?: boolean; onClick: () => void }) {
  return (
    <button
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); onClick(); }}
      className="p-1 rounded hover:bg-[#FFEDC2]/40 transition-colors"
      title={active ? "Remover dos favoritos" : "Adicionar aos favoritos"}
    >
      <Star
        className={`w-4 h-4 transition-colors ${active ? "fill-[#CC8B00] text-[#CC8B00]" : "text-[#CCD4E0] hover:text-[#CC8B00]"}`}
      />
    </button>
  );
}

export default function Demandas() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [systemFilter, setSystemFilter] = useState<string>("all");

  const { data: demandas, isLoading } = useListDemandas();
  const toggleFavorite = useToggleDemandaFavorite();
  const queryClient = useQueryClient();

  const filteredDemandas = useMemo(() => {
    if (!demandas) return [];
    return demandas.filter(demanda => {
      const matchesSearch =
        demanda.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        demanda.systemId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        demanda.author.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === "all" || demanda.status === statusFilter;
      const matchesSystem = systemFilter === "all" || demanda.system === systemFilter;
      return matchesSearch && matchesStatus && matchesSystem;
    });
  }, [demandas, searchTerm, statusFilter, systemFilter]);

  const handleToggleFavorite = (id: string) => {
    toggleFavorite.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/demandas"] });
      }
    });
  };

  const systems = Array.from(new Set(demandas?.map(d => d.system) || []));
  const statuses = Array.from(new Set(demandas?.map(d => d.status) || []));

  return (
    <div className="px-6 md:px-10 py-6 space-y-6 w-full fade-in animate-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#1E293B] mb-2">Demandas</h1>
        <span className="inline-flex items-center gap-1.5 bg-[#E6F2F9] text-[#005086] px-3 py-1 rounded text-sm font-medium">
          <Inbox className="w-3.5 h-3.5" />
          Requisições e prazos dos sistemas TCE-PR
        </span>
      </div>

      {/* Search & Filters */}
      <div className="bg-white border border-[#E4E8EF] rounded-lg p-4 flex flex-col md:flex-row gap-3 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5A7295]" />
          <Input
            placeholder="Buscar por título, número ou autor..."
            className="pl-9 border-[#E4E8EF] focus-visible:ring-[#0068AB]/30 text-[#1E293B] placeholder:text-[#5A7295]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <div className="w-full md:w-44">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="border-[#E4E8EF] text-[#1E293B]">
                <Filter className="w-4 h-4 mr-2 text-[#5A7295]" />
                <SelectValue placeholder="Situação" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as Situações</SelectItem>
                {statuses.map(status => (
                  <SelectItem key={status} value={status}>{status}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-full md:w-44">
            <Select value={systemFilter} onValueChange={setSystemFilter}>
              <SelectTrigger className="border-[#E4E8EF] text-[#1E293B]">
                <SelectValue placeholder="Sistema" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Sistemas</SelectItem>
                {systems.map(sys => (
                  <SelectItem key={sys} value={sys}>{sys}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E4E8EF] rounded-lg overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : filteredDemandas.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-14 h-14 bg-[#F1F5F9] rounded-full flex items-center justify-center mx-auto mb-4">
              <Inbox className="w-7 h-7 text-[#5A7295] opacity-50" />
            </div>
            <h3 className="text-base font-semibold text-[#1E293B]">Nenhuma demanda encontrada</h3>
            <p className="text-sm text-[#5A7295] mt-1">Tente ajustar seus filtros de busca.</p>
          </div>
        ) : (
          <>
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
                {filteredDemandas.map((d, i) => {
                  const isUrgent = d.status === "Vencida" || d.status === "Atrasada";
                  return (
                    <tr
                      key={d.id}
                      className={`border-b border-[#E4E8EF] hover:bg-[#F8FAFC] transition-colors ${i === filteredDemandas.length - 1 ? "border-b-0" : ""}`}
                    >
                      <td className="px-3 py-3 text-center">
                        <FavStar
                          active={d.favorited}
                          onClick={() => handleToggleFavorite(d.id)}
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
                        <span className={`font-medium flex items-center gap-1.5 ${isUrgent ? "text-[#E53935]" : "text-[#334155]"}`}>
                          {isUrgent && <AlertCircle className="w-3.5 h-3.5 shrink-0" />}
                          {!isUrgent && <Clock className="w-3.5 h-3.5 shrink-0 text-[#5A7295]" />}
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
                  );
                })}
              </tbody>
            </table>

            <div className="px-4 py-2.5 bg-[#F8FAFC] border-t border-[#E4E8EF]">
              <p className="text-xs text-[#5A7295]">
                {filteredDemandas.length} demanda{filteredDemandas.length !== 1 ? "s" : ""} encontrada{filteredDemandas.length !== 1 ? "s" : ""}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
