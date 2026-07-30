import { useState, useMemo } from "react";
import {
  useListInformativos,
  useMarkInformativoRead,
  useToggleInformativoFavorite,
  useListReadLogs,
  Informativo
} from "@workspace/api-client-react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  Search,
  Filter,
  Star,
  CalendarDays,
  Newspaper,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatDateTime, getSystemColor } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

export default function Informativos() {
  const [searchTerm, setSearchTerm] = useState("");
  const [systemFilter, setSystemFilter] = useState<string>("all");
  const [readFilter, setReadFilter] = useState<string>("all");

  const { data: informativos, isLoading } = useListInformativos();
  const { data: readLogs, isLoading: loadingLogs } = useListReadLogs();

  const toggleFavorite = useToggleInformativoFavorite();
  const markRead = useMarkInformativoRead();
  const queryClient = useQueryClient();

  const filteredInformativos = useMemo(() => {
    if (!informativos) return [];
    return informativos.filter(info => {
      const matchesSearch =
        info.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        info.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesSystem = systemFilter === "all" || info.system === systemFilter;
      const matchesRead = readFilter === "all" ||
        (readFilter === "unread" && !info.read) ||
        (readFilter === "read" && info.read);
      return matchesSearch && matchesSystem && matchesRead;
    });
  }, [informativos, searchTerm, systemFilter, readFilter]);

  const handleToggleFavorite = (id: string) => {
    toggleFavorite.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/informativos"] });
      }
    });
  };

  const handleMarkRead = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    markRead.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/informativos"] });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
        queryClient.invalidateQueries({ queryKey: ["/api/read-logs"] });
      }
    });
  };

  const systems = Array.from(new Set(informativos?.map(i => i.system) || []));

  return (
    <div className="px-6 md:px-10 py-6 space-y-6 w-full fade-in animate-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#1E293B] mb-2">Informativos</h1>
        <span className="inline-flex items-center gap-1.5 bg-[#FFEDC2] text-[#CC8B00] px-3 py-1 rounded text-sm font-medium">
          <Newspaper className="w-3.5 h-3.5" />
          Avisos e comunicados oficiais dos sistemas TCE-PR
        </span>
      </div>

      {/* Search & Filters */}
      <div className="bg-white border border-[#E4E8EF] rounded-lg p-4 flex flex-col md:flex-row gap-3 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5A7295]" />
          <Input
            placeholder="Buscar por título ou categoria..."
            className="pl-9 border-[#E4E8EF] focus-visible:ring-[#0068AB]/30 text-[#1E293B] placeholder:text-[#5A7295]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <div className="w-full md:w-40">
            <Select value={readFilter} onValueChange={setReadFilter}>
              <SelectTrigger className="border-[#E4E8EF] text-[#1E293B]">
                <Filter className="w-4 h-4 mr-2 text-[#5A7295]" />
                <SelectValue placeholder="Leitura" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="unread">Não Lidos</SelectItem>
                <SelectItem value="read">Lidos</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-full md:w-40">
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

      {/* Tabs */}
      <Tabs defaultValue="feed" className="w-full">
        <TabsList className="mb-4 bg-[#F1F5F9] border border-[#E4E8EF]">
          <TabsTrigger value="feed" className="data-[state=active]:bg-white data-[state=active]:text-[#1E293B] data-[state=active]:shadow-sm text-[#5A7295]">
            Informativos
          </TabsTrigger>
          <TabsTrigger value="logs" className="data-[state=active]:bg-white data-[state=active]:text-[#1E293B] data-[state=active]:shadow-sm text-[#5A7295]">
            Controle de Leitura
          </TabsTrigger>
        </TabsList>

        {/* Feed tab */}
        <TabsContent value="feed" className="m-0">
          <div className="bg-white border border-[#E4E8EF] rounded-lg overflow-hidden">
            {isLoading ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
              </div>
            ) : filteredInformativos.length === 0 ? (
              <div className="py-16 text-center">
                <div className="w-14 h-14 bg-[#F1F5F9] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Newspaper className="w-7 h-7 text-[#5A7295] opacity-50" />
                </div>
                <h3 className="text-base font-semibold text-[#1E293B]">Nenhum informativo encontrado</h3>
                <p className="text-sm text-[#5A7295] mt-1">Tente ajustar seus filtros de busca.</p>
              </div>
            ) : (
              <>
                {filteredInformativos.map((info, i) => (
                  <div
                    key={info.id}
                    className={`relative flex items-start gap-3 px-5 py-4 hover:bg-[#F8FAFC] transition-colors ${i < filteredInformativos.length - 1 ? "border-b border-[#E4E8EF]" : ""}`}
                  >
                    {/* Unread indicator */}
                    {!info.read && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#0068AB] rounded-r" />
                    )}

                    {/* Favorite */}
                    <div className="pt-0.5 shrink-0">
                      <FavStar
                        active={info.isFavorite}
                        onClick={() => handleToggleFavorite(info.id)}
                      />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-2 mb-0.5">
                        <p className={`text-sm font-semibold leading-snug ${!info.read ? "text-[#1E293B]" : "text-[#334155]"}`}>
                          {info.title}
                        </p>
                        {!info.read && (
                          <span className="shrink-0 inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold bg-[#E6F2F9] text-[#0068AB] border border-[#B3E5FC] rounded mt-0.5">
                            Novo
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5A7295] mt-0.5 line-clamp-1">
                        <OrigemBadge system={info.system} />
                        <span className="mx-1.5 text-[#CCD4E0]">·</span>
                        {formatDate(info.date)}
                        <span className="mx-1.5 text-[#CCD4E0]">·</span>
                        {info.category}
                        {info.unidade && (
                          <>
                            <span className="mx-1.5 text-[#CCD4E0]">·</span>
                            {info.unidade}
                          </>
                        )}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="shrink-0 flex items-center gap-2 pt-0.5">
                      {!info.read && (
                        <button
                          onClick={(e) => handleMarkRead(e, info.id)}
                          className="p-1 rounded hover:bg-[#E6F2F9] transition-colors text-[#5A7295] hover:text-[#0068AB]"
                          title="Marcar como lido"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      )}
                      <Link
                        href={`/informativos/${info.id}`}
                        className="text-[#0068AB] hover:text-[#005086] font-medium text-sm whitespace-nowrap flex items-center gap-1"
                      >
                        Ver mais <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}

                <div className="px-4 py-2.5 bg-[#F8FAFC] border-t border-[#E4E8EF]">
                  <p className="text-xs text-[#5A7295]">
                    {filteredInformativos.length} informativo{filteredInformativos.length !== 1 ? "s" : ""} encontrado{filteredInformativos.length !== 1 ? "s" : ""}
                  </p>
                </div>
              </>
            )}
          </div>
        </TabsContent>

        {/* Read logs tab */}
        <TabsContent value="logs" className="m-0">
          <div className="bg-white border border-[#E4E8EF] rounded-lg overflow-hidden">
            {loadingLogs ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : readLogs && readLogs.length > 0 ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E4E8EF] bg-[#F8FAFC]">
                    <th className="px-4 py-3 text-left font-semibold text-[#5A7295]">Informativo</th>
                    <th className="px-4 py-3 text-left font-semibold text-[#5A7295] w-[120px]">Sistema</th>
                    <th className="px-4 py-3 text-left font-semibold text-[#5A7295] w-[180px] whitespace-nowrap">Lido em</th>
                    <th className="px-4 py-3 text-left font-semibold text-[#5A7295] w-[150px]">Usuário</th>
                  </tr>
                </thead>
                <tbody>
                  {readLogs.map((log, i) => (
                    <tr
                      key={log.id}
                      className={`border-b border-[#E4E8EF] hover:bg-[#F8FAFC] transition-colors ${i === readLogs.length - 1 ? "border-b-0" : ""}`}
                    >
                      <td className="px-4 py-3 max-w-[300px]">
                        <Link href={`/informativos/${log.infoId}`} className="text-[#0068AB] hover:text-[#005086] font-medium hover:underline truncate block" title={log.title}>
                          {log.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium ${getSystemColor(log.system)}`}>
                          {log.system}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#5A7295]">
                        {formatDateTime(log.readAt)}
                      </td>
                      <td className="px-4 py-3 text-sm text-[#334155]">
                        {log.userName}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="py-14 text-center">
                <div className="w-12 h-12 bg-[#F1F5F9] rounded-full flex items-center justify-center mx-auto mb-3">
                  <CalendarDays className="w-6 h-6 text-[#5A7295] opacity-50" />
                </div>
                <p className="text-sm text-[#5A7295]">Nenhum registro de leitura encontrado.</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
