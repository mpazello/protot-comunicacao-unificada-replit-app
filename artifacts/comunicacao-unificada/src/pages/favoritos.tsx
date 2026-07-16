import { useState } from "react";
import { useListFavoriteLogs } from "@workspace/api-client-react";
import { Link } from "wouter";
import { 
  Star, 
  Search,
  Filter,
  FileText,
  Inbox,
  ArrowRight
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatDateTime, getSystemColor } from "@/lib/utils";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Favoritos() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: logs, isLoading } = useListFavoriteLogs();

  const filteredLogs = logs?.filter(log => 
    log.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.system.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6 fade-in animate-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Favoritos</h1>
          <p className="text-muted-foreground mt-1">Acesso rápido aos itens marcados com estrela.</p>
        </div>
      </div>

      <div className="bg-card border rounded-xl p-4 shadow-sm">
        <div className="relative max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Buscar nos favoritos..." 
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <Tabs defaultValue="cards" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="cards">Mural</TabsTrigger>
          <TabsTrigger value="table">Tabela de Log</TabsTrigger>
        </TabsList>

        <TabsContent value="cards" className="m-0">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-40 w-full rounded-xl" />
              ))
            ) : filteredLogs.length > 0 ? (
              filteredLogs.map(log => (
                <Link 
                  key={log.id} 
                  href={`/${log.type}s/${log.infoId}`}
                  className="block group bg-card border border-border/60 rounded-xl p-5 shadow-sm hover:border-accent hover:shadow-md transition-all"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="p-2 rounded-lg bg-muted text-muted-foreground group-hover:text-primary transition-colors">
                      {log.type === "demanda" ? <Inbox className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                    </div>
                    <Star className="w-5 h-5 fill-accent text-accent" />
                  </div>
                  
                  <h3 className="font-semibold text-sm leading-snug line-clamp-2 mb-3 group-hover:text-primary transition-colors">
                    {log.title}
                  </h3>
                  
                  <div className="flex items-center justify-between mt-auto pt-2 border-t border-border/50">
                    <Badge variant="secondary" className={`font-mono text-[10px] px-1.5 rounded ${getSystemColor(log.system)}`}>
                      {log.system}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
                      {log.type}
                    </span>
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-full text-center py-16 bg-card border rounded-xl shadow-sm">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <Star className="w-8 h-8 text-muted-foreground opacity-50" />
                </div>
                <h3 className="text-lg font-medium">Nenhum favorito encontrado</h3>
                <p className="text-muted-foreground">Você ainda não marcou nenhum item como favorito.</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="table" className="m-0">
          <div className="bg-card border rounded-xl shadow-sm overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="w-[100px]">Tipo</TableHead>
                  <TableHead>Título</TableHead>
                  <TableHead className="w-[120px]">Sistema</TableHead>
                  <TableHead className="w-[150px]">Data do Favorito</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      Carregando...
                    </TableCell>
                  </TableRow>
                ) : filteredLogs.length > 0 ? (
                  filteredLogs.map((log) => (
                    <TableRow key={log.id} className="hover:bg-muted/30">
                      <TableCell>
                        <Badge variant="outline" className="capitalize text-[10px]">
                          {log.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium max-w-[300px] truncate" title={log.title}>
                        {log.title}
                      </TableCell>
                      <TableCell>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium ${getSystemColor(log.system)}`}>
                          {log.system}
                        </span>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-xs">
                        {formatDateTime(log.favoritedAt || log.date)}
                      </TableCell>
                      <TableCell>
                        <Link href={`/${log.type}s/${log.infoId}`} className="p-2 hover:bg-muted rounded-md inline-block">
                          <ArrowRight className="w-4 h-4 text-muted-foreground" />
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                      Nenhum registro encontrado.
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
