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
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, getStatusColor, getSystemColor } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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

  const handleToggleFavorite = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/demandas"] });
      }
    });
  };

  const systems = Array.from(new Set(demandas?.map(d => d.system) || []));
  const statuses = Array.from(new Set(demandas?.map(d => d.status) || []));

  return (
    <div className="space-y-6 fade-in animate-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Demandas</h1>
          <p className="text-muted-foreground mt-1">Gerencie requisições e prazos dos sistemas do TCE-PR.</p>
        </div>
      </div>

      <div className="bg-card border rounded-xl p-4 shadow-sm flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Buscar por título, número ou autor..." 
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <div className="w-full md:w-40">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Status</SelectItem>
                {statuses.map(status => (
                  <SelectItem key={status} value={status}>{status}</SelectItem>
                ))}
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

      <div className="space-y-3">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-card border rounded-xl p-4 flex gap-4 h-24 items-center">
              <Skeleton className="w-12 h-12 rounded-lg" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-5 w-1/3" />
                <Skeleton className="h-4 w-1/4" />
              </div>
            </div>
          ))
        ) : filteredDemandas.length > 0 ? (
          filteredDemandas.map(demanda => (
            <DemandaCard 
              key={demanda.id} 
              demanda={demanda} 
              onToggleFavorite={handleToggleFavorite} 
            />
          ))
        ) : (
          <div className="text-center py-16 bg-card border rounded-xl shadow-sm">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Inbox className="w-8 h-8 text-muted-foreground opacity-50" />
            </div>
            <h3 className="text-lg font-medium">Nenhuma demanda encontrada</h3>
            <p className="text-muted-foreground">Tente ajustar seus filtros de busca.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function DemandaCard({ demanda, onToggleFavorite }: { demanda: Demanda, onToggleFavorite: (e: React.MouseEvent, id: string) => void }) {
  const isUrgent = demanda.status === "Vencida" || demanda.status === "Atrasada";
  
  return (
    <Link 
      href={`/demandas/${demanda.id}`}
      className="group block bg-card border rounded-xl p-4 shadow-sm hover:border-primary/40 hover:shadow-md transition-all relative overflow-hidden"
    >
      {demanda.unread && (
        <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
      )}
      
      <div className="flex items-start gap-4">
        <button 
          className="mt-1 p-1.5 rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-accent focus:outline-none focus:ring-2 focus:ring-ring"
          onClick={(e) => onToggleFavorite(e, demanda.id)}
          aria-label={demanda.favorited ? "Remover dos favoritos" : "Adicionar aos favoritos"}
          data-testid={`button-favorite-${demanda.id}`}
        >
          <Star className={`w-5 h-5 ${demanda.favorited ? "fill-accent text-accent" : ""}`} />
        </button>
        
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-1">
            <h3 className={`font-semibold text-base leading-snug group-hover:text-primary transition-colors ${demanda.unread ? 'text-foreground' : 'text-foreground/90'}`}>
              {demanda.title}
            </h3>
            <Badge variant="outline" className={`shrink-0 self-start text-[10px] uppercase font-bold tracking-wider ${getStatusColor(demanda.status)}`}>
              {demanda.status}
            </Badge>
          </div>
          
          <p className="text-sm text-muted-foreground line-clamp-1 mb-3">
            {demanda.summary}
          </p>
          
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium">
            <Badge variant="secondary" className={`font-mono text-[10px] px-2 py-0.5 rounded-md ${getSystemColor(demanda.system)}`}>
              {demanda.system} #{demanda.systemId}
            </Badge>
            
            <div className={`flex items-center gap-1.5 ${isUrgent ? 'text-destructive font-semibold' : 'text-muted-foreground'}`}>
              {isUrgent ? <AlertCircle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
              Prazo: {formatDate(demanda.deadline)}
            </div>
            
            <div className="text-muted-foreground ml-auto sm:ml-0">
              Por: {demanda.author}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
