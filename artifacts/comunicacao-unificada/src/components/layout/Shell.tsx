import { ReactNode, useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { useLogout, useGetCurrentUser } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Inbox,
  Newspaper,
  FileCheck,
  LogOut,
  ChevronsLeft,
  ChevronsRight,
  Menu,
  Settings,
} from "lucide-react";
import tceprLogo from "@/assets/tcepr-logo.jpg";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

interface ShellProps {
  children: ReactNode;
}

const navItems = [
  { href: "/", label: "Visão geral", icon: LayoutDashboard },
  { href: "/demandas", label: "Demandas", icon: Inbox },
  { href: "/informativos", label: "Informativos", icon: Newspaper },
  { href: "/certidao", label: "Certidão liberatória", icon: FileCheck },
  { href: "/configuracoes", label: "Configurações", icon: Settings },
];

export function Shell({ children }: ShellProps) {
  const [location, setLocation] = useLocation();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const logout = useLogout();
  const queryClient = useQueryClient();
  const { data: user, isError } = useGetCurrentUser();

  useEffect(() => { setMobileNavOpen(false); }, [location]);

  useEffect(() => {
    if (isError) setLocation("/login");
  }, [isError, setLocation]);

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        queryClient.clear();
        setLocation("/login");
      },
    });
  };

  if (!user) return null;

  const initials = user.name
    .split(" ")
    .slice(0, 2)
    .map((n: string) => n[0])
    .join("")
    .toUpperCase();

  const SidebarContent = ({ mobile = false }: { mobile?: boolean }) => (
    <div className={`flex flex-col h-full bg-sidebar border-r border-sidebar-border ${mobile ? "w-64" : collapsed ? "w-16" : "w-64"} transition-all duration-200`}>

      {/* Logo row */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-sidebar-border">
        <div className="flex items-center gap-2 overflow-hidden">
          <img src={tceprLogo} alt="TCE-PR" className="w-8 h-8 object-contain shrink-0" />
          {(!collapsed || mobile) && (
            <span className="font-bold text-[#005086] text-sm leading-tight whitespace-nowrap">TCE<span className="font-black">PR</span></span>
          )}
        </div>
        {!mobile && (
          <button
            onClick={() => setCollapsed(c => !c)}
            className="p-1 rounded text-sidebar-foreground/50 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
            title={collapsed ? "Expandir menu" : "Recolher menu"}
          >
            {collapsed ? <ChevronsRight className="w-4 h-4" /> : <ChevronsLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* User info */}
      {(!collapsed || mobile) && (
        <div className="px-4 py-3 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <Avatar className="w-9 h-9 shrink-0 border border-sidebar-border">
              <AvatarImage src={user.avatarUrl || undefined} />
              <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-sidebar-foreground truncate">{user.name}</p>
              <p className="text-xs text-sidebar-foreground/60 truncate">{user.org}</p>
            </div>
          </div>
        </div>
      )}
      {collapsed && !mobile && (
        <div className="px-3 py-3 border-b border-sidebar-border flex justify-center">
          <Avatar className="w-8 h-8 border border-sidebar-border">
            <AvatarImage src={user.avatarUrl || undefined} />
            <AvatarFallback className="bg-primary text-primary-foreground text-[10px] font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            location === item.href ||
            (item.href !== "/" && location.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed && !mobile ? item.label : undefined}
              style={isActive ? { background: "#CCE5F3" } : undefined}
              className={`flex items-center gap-3 px-3 py-2 rounded text-sm font-medium transition-colors
                ${isActive
                  ? "text-[#003D64]"
                  : "text-[#003D64]/75 hover:bg-[#E6F2F9] hover:text-[#003D64]"
                }
                ${collapsed && !mobile ? "justify-center px-2" : ""}
              `}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {(!collapsed || mobile) && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Sair */}
      <div className="px-2 py-3 border-t border-sidebar-border">
        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded text-sm font-medium text-sidebar-foreground/60 hover:text-destructive hover:bg-destructive/5 transition-colors
            ${collapsed && !mobile ? "justify-center px-2" : ""}
          `}
          title="Sair"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(!collapsed || mobile) && <span>Sair</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar – Desktop */}
      <aside className="hidden md:block sticky top-0 h-screen shrink-0">
        <SidebarContent />
      </aside>

      {/* Sidebar – Mobile drawer */}
      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent side="left" className="p-0 w-64 [&>button]:hidden">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SidebarContent mobile />
        </SheetContent>
      </Sheet>

      {/* Main */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <header className="md:hidden h-12 border-b border-border bg-card flex items-center px-4 gap-3 sticky top-0 z-10">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setMobileNavOpen(true)}>
            <Menu className="w-4 h-4" />
          </Button>
          <img src={tceprLogo} alt="TCE-PR" className="w-6 h-6 object-contain" />
          <span className="font-semibold text-sm text-primary">Comunicação Unificada</span>
        </header>

        {/* Page content */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
