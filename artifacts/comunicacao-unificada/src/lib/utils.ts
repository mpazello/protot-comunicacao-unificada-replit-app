import { type ClassValue, clsx } from "clsx";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return "";
  try {
    return format(parseISO(dateStr), "dd/MM/yyyy HH:mm", { locale: ptBR });
  } catch (e) {
    return dateStr;
  }
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "";
  try {
    return format(parseISO(dateStr), "dd/MM/yyyy", { locale: ptBR });
  } catch (e) {
    return dateStr;
  }
}

// Demand-status badge colors drawn from the brand's semantic Alert/Accent
// scales (see index.css `--alert-*`/`--accent-*`) plus a dedicated
// `--status-success` token for Concluída (the Informative scale doesn't
// clear 4.5:1 text contrast on light backgrounds). All three read >=4.5:1
// against card/background in both themes and stay clear of the
// system-badge hues (Integra/SGA/CACO/e-Contas/Agenda) above.
export function getStatusColor(status: string) {
  switch (status) {
    case "Vencida":
    case "Atrasada":
      return "bg-alert-700/10 text-alert-700 border-alert-700/20";
    case "Pendente":
      return "bg-accent-700/10 text-accent-700 border-accent-700/20";
    case "Concluída":
      return "bg-status-success/10 text-status-success border-status-success/20";
    default:
      return "bg-muted text-muted-foreground border-border";
  }
}

// Categorical badge colors for each integrated system. Hues are chosen to
// sit clear of the brand's Primary/Informative/Alert/Accent scales (see
// index.css `--system-*` tokens) so a system tag is never mistaken for a
// status or brand cue, while each stays >=4.5:1 text contrast in both themes.
export function getSystemColor(system: string) {
  switch (system.toUpperCase()) {
    case "INTEGRA":
      return "bg-system-integra/10 text-system-integra border-system-integra/20";
    case "SGA":
      return "bg-system-sga/10 text-system-sga border-system-sga/20";
    case "CACO":
      return "bg-system-caco/10 text-system-caco border-system-caco/20";
    case "E-CONTAS":
      return "bg-system-econtas/10 text-system-econtas border-system-econtas/20";
    case "AGENDA":
      return "bg-system-agenda/10 text-system-agenda border-system-agenda/20";
    default:
      return "bg-slate-500/10 text-slate-700 border-slate-500/20";
  }
}
