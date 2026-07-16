import { useRoute, useLocation } from "wouter";
import { 
  useGetInformativo, 
  useMarkInformativoRead, 
  useMarkInformativoUnread,
  useToggleInformativoFavorite,
  getGetInformativoQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { 
  ArrowLeft, 
  Star, 
  CalendarDays, 
  FileText, 
  Building,
  Tag,
  ExternalLink,
  CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, getSystemColor } from "@/lib/utils";

export default function InformativoDetail() {
  const [, params] = useRoute("/informativos/:id");
  const id = params?.id;
  const [, setLocation] = useLocation();
  
  const { data: info, isLoading } = useGetInformativo(id || "", { query: { queryKey: getGetInformativoQueryKey(id || ""), enabled: !!id } });
  const toggleFavorite = useToggleInformativoFavorite();
  const markRead = useMarkInformativoRead();
  const markUnread = useMarkInformativoUnread();
  const queryClient = useQueryClient();
  
  const markedReadRef = useRef<string | null>(null);

  useEffect(() => {
    if (info && !info.read && markedReadRef.current !== info.id) {
      markedReadRef.current = info.id;
      // Auto-mark as read when opened
      markRead.mutate({ id: info.id }, {
        onSuccess: (data) => {
          queryClient.setQueryData([`/api/informativos/${id}`], data);
          queryClient.invalidateQueries({ queryKey: ["/api/informativos"] });
          queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
          queryClient.invalidateQueries({ queryKey: ["/api/read-logs"] });
        }
      });
    }
  }, [info, markRead, queryClient, id]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!info) {
    return (
      <div className="text-center py-24">
        <h2 className="text-2xl font-bold">Informativo não encontrado</h2>
        <Button variant="link" onClick={() => setLocation("/informativos")} className="mt-4">
          Voltar para a lista
        </Button>
      </div>
    );
  }

  const handleToggleFavorite = () => {
    toggleFavorite.mutate({ id: info.id }, {
      onSuccess: (data) => {
        queryClient.setQueryData([`/api/informativos/${id}`], data);
        queryClient.invalidateQueries({ queryKey: ["/api/informativos"] });
      }
    });
  };

  const handleMarkUnread = () => {
    markUnread.mutate({ id: info.id }, {
      onSuccess: (data) => {
        queryClient.setQueryData([`/api/informativos/${id}`], data);
        queryClient.invalidateQueries({ queryKey: ["/api/informativos"] });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
        queryClient.invalidateQueries({ queryKey: ["/api/read-logs"] });
      }
    });
  };

  return (
    <div className="space-y-6 fade-in animate-in pb-12">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/informativos")} className="shrink-0 rounded-full">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1 flex flex-wrap items-center gap-2">
          <Badge variant="outline" className={`font-mono ${getSystemColor(info.system)}`}>
            {info.system}
          </Badge>
          <span className="text-sm font-mono text-muted-foreground">#{info.systemId}</span>
          
          <div className="ml-auto flex items-center">
            {info.read && (
              <>
                <Badge variant="secondary" className="bg-status-success/10 text-status-success hover:bg-status-success/20 border-transparent">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Lido
                </Badge>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-muted-foreground hover:text-foreground h-7 text-xs ml-2"
                  onClick={handleMarkUnread}
                >
                  Marcar como não lido
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 md:p-8 border-b bg-muted/5">
          <div className="flex justify-between items-start gap-4">
            <h1 className="text-2xl md:text-3xl font-bold text-foreground leading-tight">
              {info.title}
            </h1>
            <Button 
              variant="outline" 
              size="icon" 
              className={`shrink-0 rounded-full transition-colors ${info.isFavorite ? "border-accent text-accent hover:bg-accent/10" : ""}`}
              onClick={handleToggleFavorite}
              title={info.isFavorite ? "Remover favorito" : "Adicionar favorito"}
            >
              <Star className={`w-5 h-5 ${info.isFavorite ? "fill-accent" : ""}`} />
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-4 mt-6 text-sm">
            <div className="flex items-center gap-1.5 font-medium text-muted-foreground bg-background px-3 py-1.5 border rounded-full shadow-sm">
              <CalendarDays className="w-4 h-4 text-primary" />
              Publicado em {formatDate(info.date)}
            </div>
            <div className="flex items-center gap-1.5 font-medium text-muted-foreground bg-background px-3 py-1.5 border rounded-full shadow-sm">
              <Tag className="w-4 h-4 text-primary" />
              {info.category}
            </div>
            {info.unidade && (
              <div className="flex items-center gap-1.5 font-medium text-muted-foreground bg-background px-3 py-1.5 border rounded-full shadow-sm">
                <Building className="w-4 h-4 text-primary" />
                {info.unidade}
              </div>
            )}
          </div>
        </div>

        <div className="p-6 md:p-8">
          <div className="prose prose-slate dark:prose-invert max-w-none">
            <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-primary" />
              Comunicado
            </h3>
            
            <div className="text-[15px] leading-relaxed text-foreground/90 whitespace-pre-wrap">
              {info.content}
            </div>
            
            {info.textoConclusao && (
              <div className="mt-8 p-4 bg-muted/30 border-l-4 border-primary rounded-r-lg italic text-muted-foreground">
                {info.textoConclusao}
              </div>
            )}
          </div>
        </div>
        
        {(info.demandante || info.demandado || info.linkOrigem) && (
          <div className="p-6 bg-muted/20 border-t grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              {info.demandante && (
                <p className="text-sm">
                  <span className="font-semibold text-muted-foreground mr-2">Demandante:</span>
                  {info.demandante}
                </p>
              )}
              {info.demandado && (
                <p className="text-sm">
                  <span className="font-semibold text-muted-foreground mr-2">Demandado:</span>
                  {info.demandado}
                </p>
              )}
              {info.responsavelAbertura && (
                <p className="text-sm">
                  <span className="font-semibold text-muted-foreground mr-2">Responsável:</span>
                  {info.responsavelAbertura}
                </p>
              )}
            </div>
            
            <div className="flex items-center md:justify-end">
              {info.linkOrigem && (
                <Button variant="default" className="gap-2">
                  Acessar Documento Original
                  <ExternalLink className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
