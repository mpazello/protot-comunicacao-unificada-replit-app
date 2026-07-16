import { 
  useGetDashboardSummary, 
  useListDemandas, 
  useListInformativos 
} from "@workspace/api-client-react";
import { Link } from "wouter";
import { 
  Inbox, 
  Clock, 
  Newspaper, 
  Activity,
  ArrowRight,
  FileText,
  AlertCircle
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, getStatusColor, getSystemColor } from "@/lib/utils";

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: recentDemandas, isLoading: loadingDemandas } = useListDemandas({ status: "Pendente" });
  const { data: recentInformativos, isLoading: loadingInformativos } = useListInformativos({ read: false });

  return (
    <div className="space-y-8 fade-in animate-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Visão Geral</h1>
          <p className="text-muted-foreground mt-1">Acompanhe suas pendências e comunicados recentes.</p>
        </div>
        
        <Link href="/certidao" className="flex items-center gap-2 px-4 py-2 bg-primary/5 hover:bg-primary/10 text-primary border border-primary/20 rounded-full text-sm font-medium transition-colors">
          <FileText className="w-4 h-4" />
          Certidão Liberatória: {summary ? (summary.activeFiscalizacoes > 0 ? "Com restrições" : "Regular") : "..."}
          <ArrowRight className="w-4 h-4 ml-1" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Demandas Pendentes" 
          value={summary?.pendingDemandas} 
          icon={Inbox} 
          loading={loadingSummary}
          href="/demandas?status=Pendente"
        />
        <StatCard 
          title="Demandas Vencidas" 
          value={summary?.expiredDemandas} 
          icon={Clock} 
          loading={loadingSummary}
          trend={summary?.expiredDemandas && summary.expiredDemandas > 0 ? "urgent" : undefined}
          href="/demandas?status=Vencida"
        />
        <StatCard 
          title="Informativos Não Lidos" 
          value={summary?.unreadInformativos} 
          icon={Newspaper} 
          loading={loadingSummary}
          href="/informativos?read=false"
        />
        <StatCard 
          title="Fiscalizações Ativas" 
          value={summary?.activeFiscalizacoes} 
          icon={Activity} 
          loading={loadingSummary}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="col-span-1 border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div className="space-y-1">
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-accent-700 dark:text-accent-500" />
                Demandas Urgentes
              </CardTitle>
              <CardDescription>Prazos próximos ou já vencidos</CardDescription>
            </div>
            <ButtonLink href="/demandas" />
          </CardHeader>
          <CardContent>
            {loadingDemandas ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full rounded-md" />)}
              </div>
            ) : recentDemandas && recentDemandas.length > 0 ? (
              <div className="space-y-3">
                {recentDemandas.slice(0, 4).map(demanda => (
                  <Link 
                    key={demanda.id} 
                    href={`/demandas/${demanda.id}`}
                    className="block group p-3 rounded-lg border border-border/50 bg-card hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex justify-between items-start mb-2 gap-2">
                      <h4 className="font-medium text-sm leading-tight group-hover:text-primary transition-colors line-clamp-2">
                        {demanda.title}
                      </h4>
                      <Badge variant="outline" className={`shrink-0 text-[10px] uppercase font-semibold tracking-wider ${getStatusColor(demanda.status)}`}>
                        {demanda.status}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center text-xs text-muted-foreground mt-2">
                      <div className="flex items-center gap-2">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-medium ${getSystemColor(demanda.system)}`}>
                          {demanda.system}
                        </span>
                        <span>#{demanda.systemId}</span>
                      </div>
                      <span className="flex items-center gap-1 font-medium">
                        <Clock className="w-3.5 h-3.5" />
                        {formatDate(demanda.deadline)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-lg border border-dashed border-border">
                <Inbox className="w-8 h-8 mx-auto mb-3 opacity-20" />
                <p>Nenhuma demanda urgente no momento.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-1 border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div className="space-y-1">
              <CardTitle className="text-lg flex items-center gap-2">
                <Newspaper className="w-5 h-5 text-primary" />
                Últimos Informativos
              </CardTitle>
              <CardDescription>Comunicados não lidos</CardDescription>
            </div>
            <ButtonLink href="/informativos" />
          </CardHeader>
          <CardContent>
            {loadingInformativos ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full rounded-md" />)}
              </div>
            ) : recentInformativos && recentInformativos.length > 0 ? (
              <div className="space-y-3">
                {recentInformativos.slice(0, 5).map(info => (
                  <Link 
                    key={info.id} 
                    href={`/informativos/${info.id}`}
                    className="block group p-3 rounded-lg border border-border/50 bg-card hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 mt-1.5 rounded-full bg-primary shrink-0" />
                      <div>
                        <h4 className="font-medium text-sm leading-tight group-hover:text-primary transition-colors line-clamp-1 mb-1">
                          {info.title}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span className="font-mono">{formatDate(info.date)}</span>
                          <span>•</span>
                          <span>{info.category}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-lg border border-dashed border-border">
                <FileText className="w-8 h-8 mx-auto mb-3 opacity-20" />
                <p>Todos os informativos foram lidos.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, loading, trend, href }: { title: string, value?: number, icon: any, loading: boolean, trend?: "urgent", href?: string }) {
  const content = (
    <Card className={`border-border/50 shadow-sm transition-all ${href ? 'hover:border-primary/50 hover:shadow-md' : ''} ${trend === "urgent" ? 'border-destructive/30 bg-destructive/5' : ''}`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            {loading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="flex items-baseline gap-2">
                <span className={`text-3xl font-bold tracking-tight ${trend === "urgent" ? 'text-destructive' : ''}`}>{value || 0}</span>
              </div>
            )}
          </div>
          <div className={`p-3 rounded-xl ${trend === "urgent" ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return href ? <Link href={href} className="block">{content}</Link> : content;
}

function ButtonLink({ href }: { href: string }) {
  return (
    <Link href={href} className="text-xs font-medium text-primary hover:text-primary/80 flex items-center gap-1 bg-primary/5 px-2.5 py-1 rounded-md transition-colors">
      Ver todos <ArrowRight className="w-3 h-3" />
    </Link>
  );
}
