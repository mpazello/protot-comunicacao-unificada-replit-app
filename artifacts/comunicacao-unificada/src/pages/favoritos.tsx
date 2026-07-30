import { useState, useMemo } from "react";
import { useListFavoriteLogs } from "@workspace/api-client-react";
import { Link } from "wouter";
import {
  Search,
  Star,
  Inbox,
  Newspaper,
  ArrowRight,
  Clock,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatDateTime } from "@/lib/utils";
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

export default function Favoritos() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: logs, isLoading } = useListFavoriteLogs();

  const demandaLogs = useMemo(() =>
    (logs ?? []).filter(l =>
      l.type === "demanda" &&
      (l.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.system.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (l.systemId ?? "").toLowerCase().includes(searchTerm.toLowerCase()))
    ), [logs, searchTerm]);

  const informativoLogs = useMemo(() =>
    (logs ?? []).filter(l =>
      l.type === "informativo" &&
      (l.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.system.toLowerCase().includes(searchTerm.toLowerCase()))
    ), [logs, searchTerm]);

  return (
    <div className="px-6 md:px-10 py-6 space-y-6 w-full fade-in animate-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#1E293B] mb-2">Favoritos</h1>
        <span className="inline-flex items-center gap-1.5 bg-[#FFEDC2] text-[#CC8B00] px-3 py-1 rounded text-sm font-medium">
          <Star className="w-3.5 h-3.5 fill-[#CC8B00]" />
          Acesso rápido aos itens marcados com estrela
        </span>
      </div>

      {/* Search */}
      <div className="bg-white border border-[#E4E8EF] rounded-lg p-4">
        <div className="relative max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5A7295]" />
          <Input
            placeholder="Buscar nos favoritos..."
            className="pl-9 border-[#E4E8EF] focus-visible:ring-[#0068AB]/30 text-[#1E293B] placeholder:text-[#5A7295]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="demandas" className="w-full">
        <TabsList className="mb-4 bg-[#F1F5F9] border border-[#E4E8EF]">
          <TabsTrigger
            value="demandas"
            className="data-[state=active]:bg-white data-[state=active]:text-[#1E293B] data-[state=active]:shadow-sm text-[#5A7295] flex items-center gap-1.5"
          >
            <Inbox className="w-3.5 h-3.5" />
            Demandas
            {!isLoading && demandaLogs.length > 0 && (
              <span className="ml-1 bg-[#E6F2F9] text-[#0068AB] text-[10px] font-semibold px-1.5 py-0.5 rounded">
                {demandaLogs.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger
            value="informativos"
            className="data-[state=active]:bg-white data-[state=active]:text-[#1E293B] data-[state=active]:shadow-sm text-[#5A7295] flex items-center gap-1.5"
          >
            <Newspaper className="w-3.5 h-3.5" />
            Informativos
            {!isLoading && informativoLogs.length > 0 && (
              <span className="ml-1 bg-[#FFEDC2] text-[#CC8B00] text-[10px] font-semibold px-1.5 py-0.5 rounded">
                {informativoLogs.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        {/* ── Demandas tab ── */}
        <TabsContent value="demandas" className="m-0">
          <div className="bg-white border border-[#E4E8EF] rounded-lg overflow-hidden">
            {isLoading ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : demandaLogs.length === 0 ? (
              <div className="py-16 text-center">
                <div className="w-14 h-14 bg-[#F1F5F9] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Inbox className="w-7 h-7 text-[#5A7295] opacity-50" />
                </div>
                <h3 className="text-base font-semibold text-[#1E293B]">Nenhuma demanda favorita</h3>
                <p className="text-sm text-[#5A7295] mt-1">Marque demandas com estrela para vê-las aqui.</p>
              </div>
            ) : (
              <>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#E4E8EF] bg-[#F8FAFC]">
                      <th className="px-3 py-3 text-left font-semibold text-[#5A7295]">Origem</th>
                      <th className="px-3 py-3 text-left font-semibold text-[#5A7295]">ID</th>
                      <th className="px-3 py-3 text-left font-semibold text-[#5A7295]">Título</th>
                      <th className="px-3 py-3 text-left font-semibold text-[#5A7295] whitespace-nowrap">Favoritado em</th>
                      <th className="px-3 py-3 text-left font-semibold text-[#5A7295]">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {demandaLogs.map((log, i) => (
                      <tr
                        key={log.id}
                        className={`border-b border-[#E4E8EF] hover:bg-[#F8FAFC] transition-colors ${i === demandaLogs.length - 1 ? "border-b-0" : ""}`}
                      >
                        <td className="px-3 py-3">
                          <OrigemBadge system={log.system} />
                        </td>
                        <td className="px-3 py-3 text-[#5A7295] font-mono">{log.systemId}</td>
                        <td className="px-3 py-3 max-w-xs">
                          <span className="text-[#1E293B] font-medium truncate block">{log.title}</span>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <span className="font-medium flex items-center gap-1.5 text-[#334155]">
                            <Clock className="w-3.5 h-3.5 shrink-0 text-[#5A7295]" />
                            {log.favoritedAt ? formatDateTime(log.favoritedAt) : formatDate(log.date ?? "")}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <Link
                            href={`/demandas/${log.infoId}`}
                            className="text-[#0068AB] hover:text-[#005086] font-medium text-sm whitespace-nowrap flex items-center gap-1"
                          >
                            Ver mais <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="px-4 py-2.5 bg-[#F8FAFC] border-t border-[#E4E8EF]">
                  <p className="text-xs text-[#5A7295]">
                    {demandaLogs.length} demanda{demandaLogs.length !== 1 ? "s" : ""} favorita{demandaLogs.length !== 1 ? "s" : ""}
                  </p>
                </div>
              </>
            )}
          </div>
        </TabsContent>

        {/* ── Informativos tab ── */}
        <TabsContent value="informativos" className="m-0">
          <div className="bg-white border border-[#E4E8EF] rounded-lg overflow-hidden">
            {isLoading ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
              </div>
            ) : informativoLogs.length === 0 ? (
              <div className="py-16 text-center">
                <div className="w-14 h-14 bg-[#F1F5F9] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Newspaper className="w-7 h-7 text-[#5A7295] opacity-50" />
                </div>
                <h3 className="text-base font-semibold text-[#1E293B]">Nenhum informativo favorito</h3>
                <p className="text-sm text-[#5A7295] mt-1">Marque informativos com estrela para vê-los aqui.</p>
              </div>
            ) : (
              <>
                {informativoLogs.map((log, i) => (
                  <div
                    key={log.id}
                    className={`flex items-start gap-3 px-5 py-4 hover:bg-[#F8FAFC] transition-colors ${i < informativoLogs.length - 1 ? "border-b border-[#E4E8EF]" : ""}`}
                  >
                    {/* Star indicator */}
                    <div className="pt-0.5 shrink-0">
                      <Star className="w-4 h-4 fill-[#CC8B00] text-[#CC8B00]" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold leading-snug text-[#1E293B]">
                        {log.title}
                      </p>
                      <p className="text-xs text-[#5A7295] mt-0.5">
                        <OrigemBadge system={log.system} />
                        {log.date && (
                          <>
                            <span className="mx-1.5 text-[#CCD4E0]">·</span>
                            {formatDate(log.date)}
                          </>
                        )}
                        {log.favoritedAt && (
                          <>
                            <span className="mx-1.5 text-[#CCD4E0]">·</span>
                            Favoritado em {formatDateTime(log.favoritedAt)}
                          </>
                        )}
                      </p>
                    </div>

                    {/* Action */}
                    <div className="shrink-0 pt-0.5">
                      <Link
                        href={`/informativos/${log.infoId}`}
                        className="text-[#0068AB] hover:text-[#005086] font-medium text-sm whitespace-nowrap flex items-center gap-1"
                      >
                        Ver mais <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}

                <div className="px-4 py-2.5 bg-[#F8FAFC] border-t border-[#E4E8EF]">
                  <p className="text-xs text-[#5A7295]">
                    {informativoLogs.length} informativo{informativoLogs.length !== 1 ? "s" : ""} favorito{informativoLogs.length !== 1 ? "s" : ""}
                  </p>
                </div>
              </>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
