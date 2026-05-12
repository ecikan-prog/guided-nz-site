import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, ChevronRight, Loader2, CalendarDays, Users, MapPin, Clock } from "lucide-react";

type ViewMode = "month" | "week" | "day";

const TYPE_COLORS: Record<string, { bg: string; border: string; text: string; dot: string }> = {
  tour: { bg: "bg-emerald-50", border: "border-emerald-300", text: "text-emerald-800", dot: "bg-emerald-500" },
  transfer: { bg: "bg-blue-50", border: "border-blue-300", text: "text-blue-800", dot: "bg-blue-500" },
  rental: { bg: "bg-amber-50", border: "border-amber-300", text: "text-amber-800", dot: "bg-amber-500" },
  partner: { bg: "bg-purple-50", border: "border-purple-300", text: "text-purple-800", dot: "bg-purple-500" },
};

const TYPE_LABELS: Record<string, string> = {
  tour: "Tour",
  transfer: "Transfer",
  rental: "Rental",
  partner: "Partner",
};

function formatDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

function startOfWeek(d: Date): Date {
  const r = new Date(d);
  const day = r.getDay();
  r.setDate(r.getDate() - (day === 0 ? 6 : day - 1)); // Monday start
  return r;
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getMonthGrid(year: number, month: number): Date[][] {
  const firstDay = new Date(year, month, 1);
  const startDay = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1; // Monday=0
  const daysInMonth = getDaysInMonth(year, month);
  const weeks: Date[][] = [];
  let currentDate = addDays(firstDay, -startDay);

  for (let w = 0; w < 6; w++) {
    const week: Date[] = [];
    for (let d = 0; d < 7; d++) {
      week.push(new Date(currentDate));
      currentDate = addDays(currentDate, 1);
    }
    // Only add week if it contains days from this month
    if (week.some(d => d.getMonth() === month)) {
      weeks.push(week);
    }
  }
  return weeks;
}

interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time?: string;
  type: "tour" | "transfer" | "rental" | "partner";
  status: string;
  passengers?: number;
  customerName?: string;
  resourceName?: string;
  referenceCode?: string;
}

function EventChip({ event, compact }: { event: CalendarEvent; compact?: boolean }) {
  const colors = TYPE_COLORS[event.type] || TYPE_COLORS.tour;
  if (compact) {
    return (
      <div className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-xs ${colors.bg} ${colors.text} border ${colors.border} truncate`}>
        <span className={`w-1.5 h-1.5 rounded-full ${colors.dot} shrink-0`} />
        <span className="truncate">{event.time ? `${event.time} ` : ""}{event.title}</span>
      </div>
    );
  }
  return (
    <div className={`px-3 py-2 rounded-lg border ${colors.bg} ${colors.border} ${colors.text}`}>
      <div className="flex items-center gap-2 mb-1">
        <span className={`w-2 h-2 rounded-full ${colors.dot}`} />
        <span className="font-medium text-sm truncate">{event.title}</span>
        <span className="ml-auto text-xs opacity-70 uppercase">{TYPE_LABELS[event.type]}</span>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs opacity-80">
        {event.time && (
          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{event.time}</span>
        )}
        {event.customerName && (
          <span className="flex items-center gap-1"><Users className="w-3 h-3" />{event.customerName}</span>
        )}
        {event.passengers && (
          <span>{event.passengers} pax</span>
        )}
        {event.referenceCode && (
          <span className="font-mono">{event.referenceCode}</span>
        )}
        {event.resourceName && (
          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{event.resourceName}</span>
        )}
      </div>
    </div>
  );
}

export default function CalendarTab() {
  const today = new Date();
  const [viewMode, setViewMode] = useState<ViewMode>("month");
  const [currentDate, setCurrentDate] = useState(today);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<string>("all");

  // Calculate date range for the query
  const dateRange = useMemo(() => {
    if (viewMode === "month") {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      const start = addDays(new Date(year, month, 1), -7);
      const end = addDays(new Date(year, month + 1, 0), 7);
      return { startDate: formatDateStr(start), endDate: formatDateStr(end) };
    } else if (viewMode === "week") {
      const start = startOfWeek(currentDate);
      const end = addDays(start, 6);
      return { startDate: formatDateStr(start), endDate: formatDateStr(end) };
    } else {
      return { startDate: formatDateStr(currentDate), endDate: formatDateStr(currentDate) };
    }
  }, [viewMode, currentDate]);

  const { data: events, isLoading } = trpc.admin.calendar.getEvents.useQuery(dateRange);

  // Group events by date
  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    if (!events) return map;
    for (const ev of events) {
      if (typeFilter !== "all" && ev.type !== typeFilter) continue;
      const list = map.get(ev.date) || [];
      list.push(ev);
      map.set(ev.date, list);
    }
    // Sort each day's events by time
    for (const [, list] of Array.from(map)) {
      list.sort((a: CalendarEvent, b: CalendarEvent) => (a.time || "99:99").localeCompare(b.time || "99:99"));
    }
    return map;
  }, [events, typeFilter]);

  // Navigation
  function navigate(dir: number) {
    if (viewMode === "month") {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + dir, 1));
    } else if (viewMode === "week") {
      setCurrentDate(addDays(currentDate, dir * 7));
    } else {
      setCurrentDate(addDays(currentDate, dir));
    }
  }

  function goToday() {
    setCurrentDate(new Date());
    setSelectedDay(formatDateStr(new Date()));
  }

  // Title
  const title = useMemo(() => {
    if (viewMode === "month") {
      return currentDate.toLocaleDateString("en-NZ", { month: "long", year: "numeric" });
    } else if (viewMode === "week") {
      const start = startOfWeek(currentDate);
      const end = addDays(start, 6);
      return `${start.toLocaleDateString("en-NZ", { day: "numeric", month: "short" })} – ${end.toLocaleDateString("en-NZ", { day: "numeric", month: "short", year: "numeric" })}`;
    } else {
      return currentDate.toLocaleDateString("en-NZ", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    }
  }, [viewMode, currentDate]);

  // Stats
  const stats = useMemo(() => {
    if (!events) return { total: 0, tours: 0, transfers: 0, rentals: 0, partner: 0 };
    const filtered = typeFilter === "all" ? events : events.filter(e => e.type === typeFilter);
    return {
      total: filtered.length,
      tours: events.filter(e => e.type === "tour").length,
      transfers: events.filter(e => e.type === "transfer").length,
      rentals: events.filter(e => e.type === "rental").length,
      partner: events.filter(e => e.type === "partner").length,
    };
  }, [events, typeFilter]);

  const todayStr = formatDateStr(today);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Calendar</h2>
          <p className="text-sm text-slate-500">All bookings at a glance</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[140px] h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="tour">Tours</SelectItem>
              <SelectItem value="transfer">Transfers</SelectItem>
              <SelectItem value="rental">Rentals</SelectItem>
              <SelectItem value="partner">Partner</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex border rounded-lg overflow-hidden">
            {(["month", "week", "day"] as ViewMode[]).map(mode => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1.5 text-sm font-medium capitalize transition-colors ${
                  viewMode === mode
                    ? "bg-blue-600 text-white"
                    : "bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between bg-white rounded-lg border px-4 py-2">
        <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
          <Button variant="outline" size="sm" onClick={goToday} className="text-xs">
            Today
          </Button>
        </div>
        <Button variant="outline" size="sm" onClick={() => navigate(1)}>
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 px-1">
        {Object.entries(TYPE_LABELS).map(([type, label]) => (
          <div key={type} className="flex items-center gap-1.5 text-xs text-slate-600">
            <span className={`w-2.5 h-2.5 rounded-full ${TYPE_COLORS[type].dot}`} />
            {label}
            <span className="font-medium text-slate-800">
              ({type === "tour" ? stats.tours : type === "transfer" ? stats.transfers : type === "rental" ? stats.rentals : stats.partner})
            </span>
          </div>
        ))}
        <span className="text-xs text-slate-400 ml-auto">{stats.total} events total</span>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          <span className="ml-2 text-slate-500">Loading calendar...</span>
        </div>
      ) : viewMode === "month" ? (
        <MonthView
          currentDate={currentDate}
          eventsByDate={eventsByDate}
          todayStr={todayStr}
          selectedDay={selectedDay}
          onSelectDay={(d) => { setSelectedDay(d); setCurrentDate(new Date(d + "T00:00:00")); setViewMode("day"); }}
        />
      ) : viewMode === "week" ? (
        <WeekView
          currentDate={currentDate}
          eventsByDate={eventsByDate}
          todayStr={todayStr}
          onSelectDay={(d) => { setSelectedDay(d); setCurrentDate(new Date(d + "T00:00:00")); setViewMode("day"); }}
        />
      ) : (
        <DayView
          currentDate={currentDate}
          eventsByDate={eventsByDate}
          todayStr={todayStr}
        />
      )}
    </div>
  );
}

/* ── Month View ─────────────────────────────────────────────── */
function MonthView({
  currentDate, eventsByDate, todayStr, selectedDay, onSelectDay,
}: {
  currentDate: Date;
  eventsByDate: Map<string, CalendarEvent[]>;
  todayStr: string;
  selectedDay: string | null;
  onSelectDay: (d: string) => void;
}) {
  const weeks = getMonthGrid(currentDate.getFullYear(), currentDate.getMonth());
  const month = currentDate.getMonth();

  return (
    <Card>
      <CardContent className="p-0">
        <div className="grid grid-cols-7 border-b">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(d => (
            <div key={d} className="text-center text-xs font-medium text-slate-500 py-2 border-r last:border-r-0">
              {d}
            </div>
          ))}
        </div>
        {weeks.map((week, wi) => (
          <div key={wi} className="grid grid-cols-7 border-b last:border-b-0">
            {week.map((day, di) => {
              const dateStr = formatDateStr(day);
              const dayEvents = eventsByDate.get(dateStr) || [];
              const isToday = dateStr === todayStr;
              const isCurrentMonth = day.getMonth() === month;
              return (
                <div
                  key={di}
                  onClick={() => onSelectDay(dateStr)}
                  className={`min-h-[100px] p-1.5 border-r last:border-r-0 cursor-pointer transition-colors hover:bg-slate-50 ${
                    !isCurrentMonth ? "bg-slate-50/50" : ""
                  }`}
                >
                  <div className={`text-xs font-medium mb-1 w-6 h-6 flex items-center justify-center rounded-full ${
                    isToday ? "bg-blue-600 text-white" : isCurrentMonth ? "text-slate-700" : "text-slate-300"
                  }`}>
                    {day.getDate()}
                  </div>
                  <div className="space-y-0.5">
                    {dayEvents.slice(0, 3).map(ev => (
                      <EventChip key={ev.id} event={ev} compact />
                    ))}
                    {dayEvents.length > 3 && (
                      <div className="text-xs text-slate-400 pl-1">+{dayEvents.length - 3} more</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

/* ── Week View ──────────────────────────────────────────────── */
function WeekView({
  currentDate, eventsByDate, todayStr, onSelectDay,
}: {
  currentDate: Date;
  eventsByDate: Map<string, CalendarEvent[]>;
  todayStr: string;
  onSelectDay: (d: string) => void;
}) {
  const weekStart = startOfWeek(currentDate);
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  return (
    <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
      {days.map(day => {
        const dateStr = formatDateStr(day);
        const dayEvents = eventsByDate.get(dateStr) || [];
        const isToday = dateStr === todayStr;
        return (
          <Card key={dateStr} className={`${isToday ? "ring-2 ring-blue-500" : ""}`}>
            <CardContent className="p-3">
              <div
                className="flex items-center gap-2 mb-2 cursor-pointer hover:opacity-70"
                onClick={() => onSelectDay(dateStr)}
              >
                <div className={`text-sm font-bold ${isToday ? "text-blue-600" : "text-slate-700"}`}>
                  {day.toLocaleDateString("en-NZ", { weekday: "short" })}
                </div>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-medium ${
                  isToday ? "bg-blue-600 text-white" : "text-slate-600"
                }`}>
                  {day.getDate()}
                </div>
                {dayEvents.length > 0 && (
                  <span className="ml-auto text-xs text-slate-400">{dayEvents.length}</span>
                )}
              </div>
              <div className="space-y-1.5">
                {dayEvents.length === 0 ? (
                  <p className="text-xs text-slate-300 italic">No events</p>
                ) : (
                  dayEvents.map(ev => <EventChip key={ev.id} event={ev} />)
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

/* ── Day View ───────────────────────────────────────────────── */
function DayView({
  currentDate, eventsByDate, todayStr,
}: {
  currentDate: Date;
  eventsByDate: Map<string, CalendarEvent[]>;
  todayStr: string;
}) {
  const dateStr = formatDateStr(currentDate);
  const dayEvents = eventsByDate.get(dateStr) || [];
  const isToday = dateStr === todayStr;

  // Group by hour
  const hourSlots = useMemo(() => {
    const slots = new Map<string, CalendarEvent[]>();
    const unscheduled: CalendarEvent[] = [];
    for (const ev of dayEvents) {
      if (ev.time) {
        const hour = ev.time.split(":")[0] + ":00";
        const list = slots.get(hour) || [];
        list.push(ev);
        slots.set(hour, list);
      } else {
        unscheduled.push(ev);
      }
    }
    return { slots, unscheduled };
  }, [dayEvents]);

  // Generate hours 5am to 9pm
  const hours = Array.from({ length: 17 }, (_, i) => {
    const h = i + 5;
    return `${String(h).padStart(2, "0")}:00`;
  });

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-3 mb-4">
          <CalendarDays className={`w-5 h-5 ${isToday ? "text-blue-600" : "text-slate-400"}`} />
          <h3 className="text-lg font-semibold text-slate-800">
            {currentDate.toLocaleDateString("en-NZ", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </h3>
          <span className="ml-auto text-sm text-slate-500">{dayEvents.length} event{dayEvents.length !== 1 ? "s" : ""}</span>
        </div>

        {/* Unscheduled / all-day events */}
        {hourSlots.unscheduled.length > 0 && (
          <div className="mb-4 pb-4 border-b">
            <div className="text-xs font-medium text-slate-400 mb-2 uppercase">All Day / Unscheduled</div>
            <div className="space-y-2">
              {hourSlots.unscheduled.map(ev => <EventChip key={ev.id} event={ev} />)}
            </div>
          </div>
        )}

        {/* Hourly timeline */}
        <div className="space-y-0">
          {hours.map(hour => {
            const slotEvents = hourSlots.slots.get(hour) || [];
            return (
              <div key={hour} className="flex gap-3 min-h-[48px] border-t first:border-t-0">
                <div className="w-14 shrink-0 text-xs text-slate-400 font-mono pt-1.5 text-right pr-2">
                  {hour}
                </div>
                <div className="flex-1 py-1 space-y-1.5">
                  {slotEvents.map(ev => <EventChip key={ev.id} event={ev} />)}
                </div>
              </div>
            );
          })}
        </div>

        {dayEvents.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <CalendarDays className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No events scheduled for this day</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
