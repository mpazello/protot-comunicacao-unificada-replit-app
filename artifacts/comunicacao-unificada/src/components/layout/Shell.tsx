import { ReactNode, useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { useLogout, useGetCurrentUser, useHealthCheck } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { 
  LayoutDashboard, 
  Inbox, 
  Newspaper, 
  Calendar, 
  FileCheck, 
  Star, 
  LogOut,
  Bell,
  Search,
  Menu,
  Sun,
  Moon
} from "lucide-react";
import tceprLogo from "@/assets/tcepr-logo.jpg";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useTheme } from "@/hooks/use-theme";

interface ShellProps {
  children: ReactNode;
}

export function Shell({ children }: ShellProps) {
  const [location, setLocation] = useLocation();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const logout = useLogout();
  const queryClient = useQueryClient();
  const { theme, toggleTheme } = useTheme();
  const { data: user, isError } = useGetCurrentUser();
  const { data: health } = useHealthCheck();

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location]);

  useEffect(() => {
    if (isError) {
      setLocation("/login");
    }
  }, [isError, setLocation]);

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        queryClient.clear();
        setLocation("/login");
      }
    });
  };

  const navItems = [
    { href: "/", label: "Visão Geral", icon: LayoutDashboard },
    { href: "/demandas", label: "Demandas", icon: Inbox },
    { href: "/informativos", label: "Informativos", icon: Newspaper },
    { href: "/calendario", label: "Calendário", icon: Calendar },
    { href: "/certidao", label: "Certidão Liberatória", icon: FileCheck },
    { href: "/favoritos", label: "Favoritos", icon: Star },
  ];

  if (!user) return null; // Wait for auth or redirect to login will handle this

  const sidebarContent = (
    <>
      <div className="p-6 pb-4 border-b border-sidebar-border/60">
        <div className="flex items-center gap-3 font-semibold text-lg">
          <div className="w-9 h-9 rounded-lg bg-white/95 flex items-center justify-center shrink-0 shadow-sm">
            <img src={tceprLogo} alt="TCE-PR" className="w-7 h-7 object-contain" />
          </div>
          <span className="leading-tight">
            <span className="block text-xs text-sidebar-foreground/60 font-medium tracking-wider uppercase">TCE-PR</span>
            Comunicação
          </span>
        </div>
      </div>

      <div className="flex-1 px-4 py-6 overflow-y-auto">
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));

            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${isActive ? 'bg-sidebar-primary text-sidebar-primary-foreground' : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'}`}>
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto">
        {health && (
          <div className="px-6 py-3 text-[10px] text-sidebar-foreground/50 flex items-center gap-2 border-t border-sidebar-border/50">
            <div className={`w-1.5 h-1.5 rounded-full ${health.status === 'ok' ? 'bg-status-success' : 'bg-destructive'}`} />
            Sistema {health.status === 'ok' ? 'Operacional' : 'Instável'}
          </div>
        )}
        <div className="p-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3 px-2 py-2">
            <Avatar className="w-9 h-9 border border-sidebar-border">
              <AvatarImage src={user.avatarUrl || undefined} />
              <AvatarFallback className="bg-sidebar-accent text-sidebar-accent-foreground text-xs">{user.name.substring(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex-1 overflow-hidden">
              <div className="text-sm font-medium truncate" title={user.name}>{user.name}</div>
              <div className="text-xs text-sidebar-foreground/60 truncate">{user.org}</div>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-md text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
              title="Sair"
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex w-64 flex-col bg-sidebar border-r border-sidebar-border text-sidebar-foreground sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Sidebar - Mobile drawer */}
      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent
          side="left"
          className="w-64 p-0 flex flex-col bg-sidebar border-sidebar-border text-sidebar-foreground [&>button]:text-sidebar-foreground/60 [&>button]:hover:text-sidebar-foreground"
        >
          <SheetTitle className="sr-only">Menu de navegação</SheetTitle>
          {sidebarContent}
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Institutional gradient bar */}
        <div className="h-1 w-full bg-gradient-to-r from-[hsl(203,66%,64%)] via-[hsl(200,60%,50%)] to-[hsl(204,100%,26%)]" />
        {/* Header - Mobile only for navigation, Desktop shows context */}
        <header className="h-16 border-b border-border bg-card flex items-center justify-between px-4 md:px-8 sticky top-0 z-10">
          <div className="flex items-center gap-3 md:hidden">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileNavOpen(true)}
              data-testid="button-open-mobile-nav"
            >
              <Menu className="w-5 h-5" />
            </Button>
            <img src={tceprLogo} alt="TCE-PR" className="w-6 h-6 object-contain" />
            <span className="font-semibold text-sm">Comunicação</span>
          </div>

          <div className="hidden md:flex items-center text-sm font-medium text-muted-foreground">
            {navItems.find(i => location === i.href || (i.href !== "/" && location.startsWith(i.href)))?.label || "Comunicação Unificada"}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative hidden md:block w-64">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                type="search" 
                placeholder="Buscar demandas, informativos..." 
                className="w-full h-9 bg-muted/50 border border-transparent rounded-md pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
              />
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-foreground"
              onClick={toggleTheme}
              title={theme === "dark" ? "Ativar modo claro" : "Ativar modo escuro"}
              data-testid="button-toggle-theme"
            >
              {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>
            <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full border border-card" />
            </Button>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 p-4 md:p-8 overflow-y-auto">
          <div className="max-w-6xl mx-auto space-y-6">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
