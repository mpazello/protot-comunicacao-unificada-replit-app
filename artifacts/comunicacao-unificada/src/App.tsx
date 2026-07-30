import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { Shell } from '@/components/layout/Shell';
import { ThemeProvider } from '@/hooks/use-theme';

import Login from '@/pages/login';
import Dashboard from '@/pages/dashboard';
import Demandas from '@/pages/demandas';
import DemandaDetail from '@/pages/demanda-detail';
import Informativos from '@/pages/informativos';
import InformativoDetail from '@/pages/informativo-detail';
import Calendario from '@/pages/calendario';
import Certidao from '@/pages/certidao';
import Favoritos from '@/pages/favoritos';
import Configuracoes from '@/pages/configuracoes';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      
      {/* Protected Routes Wrapper */}
      <Route path="/.*">
        {() => (
          <Shell>
            <Switch>
              <Route path="/" component={Dashboard} />
              <Route path="/demandas" component={Demandas} />
              <Route path="/demandas/:id" component={DemandaDetail} />
              <Route path="/informativos" component={Informativos} />
              <Route path="/informativos/:id" component={InformativoDetail} />
              <Route path="/calendario" component={Calendario} />
              <Route path="/certidao" component={Certidao} />
              <Route path="/favoritos" component={Favoritos} />
              <Route path="/configuracoes" component={Configuracoes} />
              <Route component={NotFound} />
            </Switch>
          </Shell>
        )}
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
