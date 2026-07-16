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
  Tag
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatDateTime, getSystemColor } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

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

  const handleToggleFavorite = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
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
    <div className="space-y-6 fade-in animate-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Informativos</h1>
          <p className="text-muted-foreground mt-1">Avisos e comunicados oficiais dos sistemas TCE-PR.</p>
        </div>
      </div>

      <div className="bg-card border rounded-xl p-4 shadow-sm flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Buscar por título ou categoria..." 
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <div className="w-full md:w-40">
            <Select value={readFilter} onValueChange={setReadFilter}>
              <SelectTrigger>
                <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Status" />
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
              <SelectTrigger>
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

      <Tabs defaultValue="feed" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="feed">Informativos</TabsTrigger>
          <TabsTrigger value="logs">Controle de Leitura</TabsTrigger>
        </TabsList>

        <TabsContent value="feed" className="m-0">
          <div className="grid grid-cols-1 gap-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-card border rounded-xl p-5 flex gap-4 h-32 items-center">
                  <Skeleton className="w-12 h-12 rounded-lg" />
                  <div className="space-y-3 flex-1">
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </div>
              ))
            ) : filteredInformativos.length > 0 ? (
              filteredInformativos.map(info => (
                <InformativoCard 
                  key={info.id} 
                  info={info} 
                  onToggleFavorite={handleToggleFavorite}
                  onMarkRead={handleMarkRead}
                />
              ))
            ) : (
              <div className="text-center py-16 bg-card border rounded-xl shadow-sm">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <Newspaper className="w-8 h-8 text-muted-foreground opacity-50" />
                </div>
                <h3 className="text-lg font-medium">Nenhum informativo encontrado</h3>
                <p className="text-muted-foreground">Tente ajustar seus filtros de busca.</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="logs" className="m-0">
          <div className="bg-card border rounded-xl shadow-sm overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>Informativo</TableHead>
                  <TableHead className="w-[120px]">Sistema</TableHead>
                  <TableHead className="w-[180px]">Lido em</TableHead>
                  <TableHead className="w-[150px]">Usuário</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingLogs ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      Carregando...
                    </TableCell>
                  </TableRow>
                ) : readLogs && readLogs.length > 0 ? (
                  readLogs.map(log => (
                    <TableRow key={log.id} className="hover:bg-muted/30">
                      <TableCell className="font-medium max-w-[300px] truncate" title={log.title}>
                        <Link href={`/informativos/${log.infoId}`} className="hover:underline text-foreground">
                          {log.title}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium ${getSystemColor(log.system)}`}>
                          {log.system}
                        </span>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-xs">
                        {formatDateTime(log.readAt)}
                      </TableCell>
                      <TableCell className="text-sm">
                        {log.userName}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                      Nenhum registro de leitura encontrado.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function InformativoCard({ info, onToggleFavorite, onMarkRead }: { 
  info: Informativo, 
  onToggleFavorite: (e: React.MouseEvent, id: string) => void,
  onMarkRead: (e: React.MouseEvent, id: string) => void
}) {
  return (
    <Link 
      href={`/informativos/${info.id}`}
      className={`group block bg-card border rounded-xl p-5 shadow-sm hover:border-primary/40 hover:shadow-md transition-all relative overflow-hidden ${!info.read ? 'bg-primary/[0.02]' : ''}`}
    >
      {!info.read && (
        <div className="absolute top-0 left-0 w-1.5 h-full bg-primary" />
      )}
      
      <div className="flex items-start gap-4">
        <div className="flex flex-col gap-2 mt-1">
          <button 
            className="p-1.5 rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-accent focus:outline-none focus:ring-2 focus:ring-ring"
            onClick={(e) => onToggleFavorite(e, info.id)}
            aria-label={info.isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
          >
            <Star className={`w-5 h-5 ${info.isFavorite ? "fill-accent text-accent" : ""}`} />
          </button>
          
          {!info.read && (
            <button 
              className="p-1.5 rounded-full hover:bg-primary/10 transition-colors text-muted-foreground hover:text-primary focus:outline-none focus:ring-2 focus:ring-ring"
              onClick={(e) => onMarkRead(e, info.id)}
              title="Marcar como lido"
            >
              <CheckCircle2 className="w-5 h-5" />
            </button>
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-2">
            <h3 className={`font-semibold text-lg leading-snug group-hover:text-primary transition-colors ${!info.read ? 'text-foreground' : 'text-foreground/80'}`}>
              {info.title}
            </h3>
          </div>
          
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4 leading-relaxed">
            {info.content}
          </p>
          
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium">
            <Badge variant="secondary" className={`font-mono text-[10px] px-2 py-0.5 rounded-md ${getSystemColor(info.system)}`}>
              {info.system}
            </Badge>
            
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <CalendarDays className="w-3.5 h-3.5" />
              {formatDate(info.date)}
            </div>
            
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Tag className="w-3.5 h-3.5" />
              {info.category}
            </div>

            {info.unidade && (
              <div className="text-muted-foreground ml-auto sm:ml-0 border-l pl-4 hidden sm:block">
                {info.unidade}
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
