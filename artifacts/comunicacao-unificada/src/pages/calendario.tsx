import { useState } from "react";
import { useListCalendarEvents, CalendarEvent } from "@workspace/api-client-react";
import { Link } from "wouter";
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon,
  Filter
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { getStatusColor, getSystemColor } from "@/lib/utils";

export default function Calendario() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [systemFilter, setSystemFilter] = useState("all");
  
  const { data: events, isLoading } = useListCalendarEvents();

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const today = () => setCurrentDate(new Date());

  const days = eachDayOfInterval({
    start: startOfMonth(currentDate),
    end: endOfMonth(currentDate)
  });

  // Calculate padding days to align the first day with correct weekday
  const startDay = days[0].getDay(); // 0 is Sunday
  const paddingDays = Array.from({ length: startDay }, (_, i) => i);

  const getEventsForDay = (day: Date) => {
    if (!events) return [];
    return events.filter(event => {
      if (systemFilter !== "all" && event.system !== systemFilter) return false;
      
      const eventDate = parseISO(event.date);
      return isSameDay(eventDate, day);
    });
  };

  const systems = Array.from(new Set(events?.map(e => e.system) || []));
  const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  return (
    <div className="space-y-6 fade-in animate-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Calendário</h1>
          <p className="text-muted-foreground mt-1">Visão integrada de todos os prazos.</p>
        </div>
        
        <div className="flex items-center gap-2">
          <Select value={systemFilter} onValueChange={setSystemFilter}>
            <SelectTrigger className="w-[180px]">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filtrar Sistema" />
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

      <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between bg-muted/10">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold capitalize">
              {format(currentDate, "MMMM yyyy", { locale: ptBR })}
            </h2>
            <Button variant="outline" size="sm" onClick={today} className="hidden sm:flex h-8">
              Hoje
            </Button>
          </div>
          
          <div className="flex gap-1">
            <Button variant="outline" size="icon" onClick={prevMonth}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={nextMonth}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-7 border-b bg-muted/5">
          {weekDays.map(day => (
            <div key={day} className="py-2 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 auto-rows-fr min-h-[600px]">
          {paddingDays.map(i => (
            <div key={`pad-${i}`} className="border-r border-b border-border/50 bg-muted/5 min-h-[120px]" />
          ))}
          
          {days.map(day => {
            const dayEvents = getEventsForDay(day);
            const isToday = isSameDay(day, new Date());
            
            return (
              <div 
                key={day.toISOString()} 
                className={`border-r border-b border-border/50 p-1.5 min-h-[120px] transition-colors hover:bg-muted/10 ${isToday ? 'bg-primary/5' : ''}`}
              >
                <div className="flex justify-between items-center mb-1.5">
                  <span className={`text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full ${isToday ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>
                    {format(day, "d")}
                  </span>
                  {dayEvents.length > 0 && (
                    <span className="text-[10px] font-bold text-muted-foreground">
                      {dayEvents.length}
                    </span>
                  )}
                </div>
                
                <div className="space-y-1 overflow-y-auto max-h-[90px] pr-1 scrollbar-hide">
                  {dayEvents.map(event => (
                    <EventPill key={event.id} event={event} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function EventPill({ event }: { event: CalendarEvent }) {
  const isDemanda = event.id.includes('dem');
  const href = isDemanda ? `/demandas/${event.systemId}` : `/informativos/${event.systemId}`;
  
  return (
    <Link 
      href={href}
      className={`block px-1.5 py-1 text-[10px] rounded leading-tight border transition-colors hover:opacity-80 truncate ${getSystemColor(event.system)}`}
      title={`${event.system} #${event.systemId} - ${event.status}`}
    >
      <span className="font-semibold">{event.system}</span>
      <span className="opacity-70 ml-1">#{event.systemId}</span>
    </Link>
  );
}
