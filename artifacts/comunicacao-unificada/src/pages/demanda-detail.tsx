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
  CheckCircle2,
  CalendarDays,
  ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatDateTime, getStatusColor, getSystemColor } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";

export default function DemandaDetail() {
  const [, params] = useRoute("/demandas/:id");
  const id = params?.id;
  const [, setLocation] = useLocation();
  
  const { data: demanda, isLoading } = useGetDemanda(id || "", { query: { queryKey: getGetDemandaQueryKey(id || ""), enabled: !!id } });
  const toggleFavorite = useToggleDemandaFavorite();
  const queryClient = useQueryClient();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!demanda) {
    return (
      <div className="text-center py-24">
        <h2 className="text-2xl font-bold">Demanda não encontrada</h2>
        <Button variant="link" onClick={() => setLocation("/demandas")} className="mt-4">
          Voltar para a lista
        </Button>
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

  return (
    <div className="space-y-6 fade-in animate-in pb-12">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/demandas")} className="shrink-0 rounded-full">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1 flex flex-wrap items-center gap-2">
          <Badge variant="outline" className={`font-mono ${getSystemColor(demanda.system)}`}>
            {demanda.system}
          </Badge>
          <span className="text-sm font-mono text-muted-foreground">#{demanda.systemId}</span>
          <Badge variant="outline" className={`ml-auto uppercase text-xs font-bold ${getStatusColor(demanda.status)}`}>
            {demanda.status}
          </Badge>
        </div>
      </div>

      <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 md:p-8 border-b bg-muted/10 relative">
          {demanda.unread && (
            <Badge className="absolute top-4 right-4 bg-primary text-primary-foreground">Nova</Badge>
          )}
          <div className="flex justify-between items-start gap-4">
            <h1 className="text-2xl md:text-3xl font-bold text-foreground leading-tight">
              {demanda.title}
            </h1>
            <Button 
              variant="outline" 
              size="icon" 
              className={`shrink-0 rounded-full transition-colors ${demanda.favorited ? "border-accent text-accent hover:bg-accent/10" : ""}`}
              onClick={handleToggleFavorite}
              title={demanda.favorited ? "Remover favorito" : "Adicionar favorito"}
            >
              <Star className={`w-5 h-5 ${demanda.favorited ? "fill-accent" : ""}`} />
            </Button>
          </div>
          
          <p className="mt-4 text-lg text-muted-foreground">
            {demanda.summary}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
            <div className="flex items-center gap-3 bg-background p-3 rounded-lg border shadow-sm">
              <div className="p-2 bg-primary/10 text-primary rounded-md">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Prazo Final</p>
                <p className="text-sm font-semibold">{formatDate(demanda.deadline)}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 bg-background p-3 rounded-lg border shadow-sm">
              <div className="p-2 bg-primary/10 text-primary rounded-md">
                <Building className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Entidade</p>
                <p className="text-sm font-semibold truncate" title={demanda.entity}>{demanda.entity}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-background p-3 rounded-lg border shadow-sm">
              <div className="p-2 bg-primary/10 text-primary rounded-md">
                <User className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Autor</p>
                <p className="text-sm font-semibold truncate" title={demanda.author}>{demanda.author}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 md:p-8">
          <div className="prose prose-slate dark:prose-invert max-w-none">
            <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-primary" />
              Conteúdo da Demanda
            </h3>
            
            {demanda.content ? (
              <div className="bg-muted/30 p-6 rounded-xl border whitespace-pre-wrap font-serif leading-relaxed text-[15px]">
                {demanda.content}
              </div>
            ) : (
              <p className="text-muted-foreground italic">Conteúdo não disponível.</p>
            )}
            
            {demanda.signatures && demanda.signatures.length > 0 && (
              <div className="mt-12 pt-8 border-t">
                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Assinaturas</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {demanda.signatures.map((sig, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="w-1 h-full bg-border rounded-full" />
                      <div>
                        <p className="font-semibold">{sig.name}</p>
                        <p className="text-sm text-muted-foreground">{sig.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        
        <div className="p-4 bg-muted/20 border-t flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs text-muted-foreground flex items-center gap-2">
            <CalendarDays className="w-4 h-4" />
            Recebido em {formatDateTime(demanda.dateReceived)}
            {demanda.channel && ` via ${demanda.channel}`}
          </div>
          
          <Button variant="outline" className="gap-2">
            Ver no {demanda.system}
            <ExternalLink className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
