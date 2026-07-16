import { useGetCertidaoStatus, useListPendencias } from "@workspace/api-client-react";
import { 
  FileCheck, 
  AlertTriangle, 
  CheckCircle2, 
  RefreshCw,
  ExternalLink,
  ShieldCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import tceprLogo from "@/assets/tcepr-logo.jpg";

export default function Certidao() {
  const { data: status, isLoading: loadingStatus, refetch } = useGetCertidaoStatus();
  const { data: pendencias, isLoading: loadingPendencias } = useListPendencias();

  return (
    <div className="space-y-6 fade-in animate-in max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Certidão Liberatória</h1>
          <p className="text-muted-foreground mt-1">Status de regularidade perante o TCE-PR.</p>
        </div>
        
        <Button variant="outline" onClick={() => refetch()} className="gap-2" disabled={loadingStatus}>
          <RefreshCw className={`w-4 h-4 ${loadingStatus ? 'animate-spin' : ''}`} />
          Atualizar Status
        </Button>
      </div>

      {loadingStatus ? (
        <Skeleton className="h-48 w-full rounded-xl" />
      ) : status ? (
        <div className={`p-8 rounded-2xl border shadow-sm relative overflow-hidden ${status.valid ? 'bg-status-success/5 border-status-success/20' : 'bg-destructive/5 border-destructive/20'}`}>
          <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
            <ShieldCheck className={`w-48 h-48 ${status.valid ? 'text-status-success' : 'text-destructive'}`} />
          </div>
          
          <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-8">
            <div className="w-24 h-24 bg-card rounded-xl shadow-sm border p-2 shrink-0">
              <img src={tceprLogo} alt="TCE-PR Logo" className="w-full h-full object-contain rounded-lg" />
            </div>
            
            <div className="flex-1 text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold mb-4 border bg-background shadow-sm">
                {status.valid ? (
                  <><CheckCircle2 className="w-4 h-4 text-status-success" /><span className="text-status-success">REGULAR</span></>
                ) : (
                  <><AlertTriangle className="w-4 h-4 text-destructive" /><span className="text-destructive">IRREGULAR</span></>
                )}
              </div>
              
              <h2 className="text-2xl font-bold mb-2">{status.statusLabel}</h2>
              <p className="text-muted-foreground mb-6">
                Válida até: <strong className="text-foreground">{formatDate(status.validUntil)}</strong>
              </p>
              
              <Button className={`gap-2 ${status.valid ? 'bg-status-success hover:bg-status-success/90 text-status-success-foreground' : ''}`}>
                Emitir Certidão
                <ExternalLink className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {status && !status.valid && (
        <div className="mt-12 space-y-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            Motivos de Irregularidade ({status.pendenciasCount})
          </h3>
          
          <Card>
            <CardHeader className="bg-muted/30 border-b">
              <CardTitle className="text-base">Pendências Ativas</CardTitle>
              <CardDescription>É necessário regularizar os itens abaixo para emissão da certidão.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {loadingPendencias ? (
                <div className="p-4 space-y-4">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : pendencias && pendencias.length > 0 ? (
                <ul className="divide-y">
                  {pendencias.map(pend => (
                    <li key={pend.id} className="p-4 hover:bg-muted/30 transition-colors flex items-start gap-3">
                      <div className="mt-1 p-1 bg-destructive/10 text-destructive rounded-full">
                        <AlertTriangle className="w-3 h-3" />
                      </div>
                      <div>
                        <p className="font-medium text-sm text-foreground">{pend.title}</p>
                        <Button variant="link" className="h-auto p-0 text-xs mt-1">Ver detalhes e regularizar</Button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-8 text-center text-muted-foreground">
                  Nenhuma pendência encontrada.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
