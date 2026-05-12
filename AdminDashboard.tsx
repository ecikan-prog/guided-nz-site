import { useState, useEffect, useMemo } from "react";
import { useRoute, useLocation, Link } from "wouter";
import FleetTab from "./FleetTab";
import CalendarTab from "./CalendarTab";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import {
  LayoutDashboard, CalendarDays, Package, Truck, Users, Calendar,
  ChevronLeft, ChevronRight, Plus, Edit, Trash2,
  DollarSign, Clock, CheckCircle, XCircle, Loader2, LogOut, Menu, X, Mail, MessageSquare,
  MapPin, UserCheck, AlertTriangle, RefreshCw, Handshake, Download, FileText, Percent, ClipboardCheck, Copy
} from "lucide-react";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "dispatch", label: "Dispatch", icon: MapPin },
  { id: "bookings", label: "Bookings", icon: CalendarDays },
  { id: "resources", label: "Resources", icon: UserCheck },
  { id: "products", label: "Tours & Transfers", icon: Package },
  { id: "availability", label: "Availability", icon: Calendar },
  { id: "vehicles", label: "Vehicles", icon: Truck },
  { id: "customers", label: "Customers", icon: Users },
  { id: "partners", label: "Partners", icon: Handshake },
  { id: "fleet", label: "Fleet", icon: ClipboardCheck },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
];

export default function AdminDashboard() {
  const [, params] = useRoute("/admin/:tab");
  const [, navigate] = useLocation();
  const routeTab = params?.tab || "overview";
  const activeTab = routeTab === "dashboard" ? "overview" : routeTab;
  
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { data: session, isLoading: sessionLoading, refetch } = trpc.adminAuth.checkSession.useQuery(
    undefined,
    { retry: 2, retryDelay: 500 }
  );
  const logout = trpc.adminAuth.logout.useMutation({
    onSuccess: () => {
      window.location.href = "/admin";
    },
  });
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    if (!sessionLoading && session) {
      if (!session.authenticated && !authChecked) {
        setAuthChecked(true);
        const timer = setTimeout(() => refetch(), 600);
        return () => clearTimeout(timer);
      }
      if (!session.authenticated && authChecked) {
        navigate("/admin");
      }
    }
  }, [session, sessionLoading, authChecked, navigate, refetch]);

  if (sessionLoading || (!session?.authenticated && !authChecked)) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1e3a5f]" />
      </div>
    );
  }

  if (!session?.authenticated) return null;

  const handleTabClick = (tabId: string) => {
    const route = tabId === "overview" ? "/admin/overview" : `/admin/${tabId}`;
    navigate(route);
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-[#1e3a5f] text-white p-4 flex items-center justify-between">
        <h1 className="text-lg font-bold">Guided NZ Admin</h1>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
        >
          {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside
        className={`fixed md:relative w-64 bg-[#1e3a5f] text-white min-h-screen p-4 flex flex-col transition-all duration-300 z-50 md:z-auto ${
          sidebarOpen ? "left-0" : "-left-64 md:left-0"
        }`}
      >
        <div className="mb-8 hidden md:block">
          <h1 className="text-xl font-bold">Guided NZ Admin</h1>
          <p className="text-sm text-blue-200 mt-1">Guided NZ Tours</p>
        </div>
        <nav className="space-y-1 flex-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                activeTab === tab.id ? "bg-white/20 text-white font-medium" : "text-blue-200 hover:bg-white/10 hover:text-white"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </nav>
        <div className="space-y-1 pt-2 border-t border-white/20">
          <Link href="/">
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-blue-200 hover:bg-white/10 hover:text-white">
              <ChevronLeft className="w-4 h-4" /> Back to Website
            </button>
          </Link>
          <button
            onClick={() => logout.mutate()}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-blue-200 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-8 overflow-y-auto w-full">
        {activeTab === "overview" && <OverviewTab />}
        {activeTab === "dispatch" && <DispatchTab />}
        {activeTab === "bookings" && <BookingsTab />}
        {activeTab === "resources" && <ResourcesTab />}
        {activeTab === "products" && <ProductsTab />}
        {activeTab === "availability" && <AvailabilityTab />}
        {activeTab === "vehicles" && <VehiclesTab />}
        {activeTab === "customers" && <CustomersTab />}
        {activeTab === "partners" && <PartnersTab />}
        {activeTab === "fleet" && <FleetTab />}
        {activeTab === "calendar" && <CalendarTab />}
      </main>
    </div>
  );
}

/* ── Helpers ──────────────────────────────────────────── */
function StatCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: any; color: string }) {
  const colors: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
    purple: "bg-purple-50 text-purple-600",
    indigo: "bg-indigo-50 text-indigo-600",
  };
  return (
    <Card>
      <CardContent className="pt-6 flex items-center gap-4">
        <div className={`p-3 rounded-lg ${colors[color] || colors.blue}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800",
    confirmed: "bg-green-100 text-green-800",
    completed: "bg-blue-100 text-blue-800",
    cancelled: "bg-red-100 text-red-800",
    refunded: "bg-gray-100 text-gray-800",
  };
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${styles[status] || "bg-gray-100 text-gray-600"}`}>
      {status}
    </span>
  );
}

function formatMinutes(m: number): string {
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

function getDateStr(date: Date): string {
  return date.toISOString().split("T")[0];
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/* ── Overview Tab ─────────────────────────────────────── */
function OverviewTab() {
  const { data: stats, isLoading } = trpc.admin.stats.useQuery();
  const { data: icalData } = trpc.admin.getIcalUrl.useQuery();
  const [copied, setCopied] = useState(false);

  const icalUrl = icalData
    ? `${window.location.origin}${icalData.path}?token=${icalData.token}`
    : "";

  function handleCopyIcal() {
    if (!icalUrl) return;
    navigator.clipboard.writeText(icalUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard icon={CalendarDays} label="Total Bookings" value={stats?.totalBookings || 0} color="blue" />
        <StatCard icon={CheckCircle} label="Confirmed" value={stats?.confirmedBookings || 0} color="green" />
        <StatCard icon={Clock} label="Pending" value={stats?.pendingBookings || 0} color="amber" />
        <StatCard icon={DollarSign} label="Total Revenue" value={`$${(stats?.totalRevenueNzd || 0).toLocaleString()}`} color="emerald" />
        <StatCard icon={Users} label="Customers" value={stats?.totalCustomers || 0} color="purple" />
        <StatCard icon={Package} label="Products" value={stats?.totalProducts || 0} color="indigo" />
      </div>

      {/* iCal Calendar Feed */}
      {icalUrl && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2 text-blue-900">
              <CalendarDays className="w-5 h-5" />
              Google Calendar Subscription
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-blue-800">
              Subscribe to this feed in Google Calendar to see all bookings on your phone. In Google Calendar, go to <strong>Other calendars → From URL</strong> and paste the link below.
            </p>
            <div className="flex items-center gap-2">
              <input
                readOnly
                value={icalUrl}
                className="flex-1 text-xs bg-white border border-blue-200 rounded px-3 py-2 font-mono text-gray-700 select-all"
                onClick={e => (e.target as HTMLInputElement).select()}
              />
              <Button
                size="sm"
                variant="outline"
                className="shrink-0 bg-white border-blue-300 text-blue-700 hover:bg-blue-100"
                onClick={handleCopyIcal}
              >
                {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? "Copied!" : "Copy"}
              </Button>
            </div>
            <p className="text-xs text-blue-600">
              Keep this URL private — it grants read access to all booking data.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   DISPATCH TAB — Day/Week calendar showing bookings per resource
   ══════════════════════════════════════════════════════════ */
function DispatchTab() {
  const [viewMode, setViewMode] = useState<"day" | "week">("day");
  const [currentDate, setCurrentDate] = useState(() => new Date());

  const startDate = useMemo(() => {
    if (viewMode === "day") return getDateStr(currentDate);
    const d = new Date(currentDate);
    d.setDate(d.getDate() - d.getDay() + 1); // Monday
    return getDateStr(d);
  }, [currentDate, viewMode]);

  const endDate = useMemo(() => {
    if (viewMode === "day") return startDate;
    const d = new Date(startDate);
    d.setDate(d.getDate() + 6); // Sunday
    return getDateStr(d);
  }, [startDate, viewMode]);

  const { data: entries, isLoading: entriesLoading, refetch: refetchEntries } = trpc.admin.dispatch.getEntries.useQuery({ startDate, endDate });
  const { data: resources } = trpc.admin.dispatch.getResources.useQuery();
  const { data: blocks } = trpc.admin.dispatch.getBlocks.useQuery({ startDate, endDate });

  const assignResource = trpc.admin.bookingResource.assign.useMutation({
    onSuccess: () => { refetchEntries(); toast.success("Resource assigned"); },
    onError: (err) => toast.error(err.message),
  });
  const reassignResource = trpc.admin.bookingResource.reassign.useMutation({
    onSuccess: () => { refetchEntries(); toast.success("Resource reassigned"); },
    onError: (err) => toast.error(err.message),
  });
  const unassignResource = trpc.admin.bookingResource.unassign.useMutation({
    onSuccess: () => { refetchEntries(); toast.success("Resource unassigned"); },
    onError: (err) => toast.error(err.message),
  });

  const activeResources = useMemo(() => resources?.filter((r: any) => r.isActive) || [], [resources]);

  const navigate = (dir: number) => {
    setCurrentDate(prev => addDays(prev, viewMode === "day" ? dir : dir * 7));
  };

  const goToday = () => setCurrentDate(new Date());

  // Group entries by resource for day view
  const entriesByResource = useMemo(() => {
    if (!entries || !activeResources.length) return {};
    const map: Record<number, any[]> = {};
    activeResources.forEach((r: any) => { map[r.id] = []; });
    // Add "unassigned" bucket
    map[0] = [];
    entries.forEach((e: any) => {
      const rid = e.resourceId || 0;
      if (!map[rid]) map[rid] = [];
      map[rid].push(e);
    });
    return map;
  }, [entries, activeResources]);

  // For week view, group by date then resource
  const weekDates = useMemo(() => {
    if (viewMode !== "week") return [];
    const dates: string[] = [];
    const d = new Date(startDate);
    for (let i = 0; i < 7; i++) {
      dates.push(getDateStr(d));
      d.setDate(d.getDate() + 1);
    }
    return dates;
  }, [startDate, viewMode]);

  const RESOURCE_COLORS = ["bg-blue-100 border-blue-300", "bg-green-100 border-green-300", "bg-purple-100 border-purple-300", "bg-amber-100 border-amber-300", "bg-rose-100 border-rose-300", "bg-teal-100 border-teal-300"];

  if (entriesLoading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin" /></div>;

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Dispatch Calendar</h2>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex bg-white rounded-lg shadow-sm border">
            <button
              onClick={() => setViewMode("day")}
              className={`px-3 py-1.5 text-sm rounded-l-lg ${viewMode === "day" ? "bg-[#1e3a5f] text-white" : "text-gray-600 hover:bg-gray-50"}`}
            >
              Day
            </button>
            <button
              onClick={() => setViewMode("week")}
              className={`px-3 py-1.5 text-sm rounded-r-lg ${viewMode === "week" ? "bg-[#1e3a5f] text-white" : "text-gray-600 hover:bg-gray-50"}`}
            >
              Week
            </button>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={goToday}>Today</Button>
          <Button variant="outline" size="sm" onClick={() => navigate(1)}>
            <ChevronRight className="w-4 h-4" />
          </Button>
          <span className="text-sm font-medium text-gray-700 ml-2">
            {viewMode === "day"
              ? new Date(startDate + "T00:00:00").toLocaleDateString("en-NZ", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
              : `${new Date(startDate + "T00:00:00").toLocaleDateString("en-NZ", { day: "numeric", month: "short" })} – ${new Date(endDate + "T00:00:00").toLocaleDateString("en-NZ", { day: "numeric", month: "short", year: "numeric" })}`
            }
          </span>
          <Button variant="outline" size="sm" onClick={() => refetchEntries()}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Day View */}
      {viewMode === "day" && (
        <div className="space-y-4">
          {/* Unassigned bookings first */}
          {entriesByResource[0]?.length > 0 && (
            <Card className="border-amber-300 bg-amber-50">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span className="text-amber-800">Unassigned Bookings ({entriesByResource[0].length})</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {entriesByResource[0].map((e: any) => (
                  <DispatchEntry
                    key={e.id}
                    entry={e}
                    resources={activeResources}
                    onAssign={(bookingId, resourceId) => assignResource.mutate({ bookingId, resourceId })}
                    onReassign={(bookingId, newResourceId) => reassignResource.mutate({ bookingId, newResourceId })}
                    onUnassign={(bookingId) => unassignResource.mutate({ bookingId })}
                    colorClass="bg-amber-50 border-amber-200"
                  />
                ))}
              </CardContent>
            </Card>
          )}

          {/* Per-resource lanes */}
          {activeResources.map((r: any, idx: number) => {
            const resourceEntries = entriesByResource[r.id] || [];
            const resourceBlocks = blocks?.filter((b: any) => b.resourceId === r.id) || [];
            const colorClass = RESOURCE_COLORS[idx % RESOURCE_COLORS.length];

            return (
              <Card key={r.id} className={`border ${colorClass.split(" ")[1]}`}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${colorClass.split(" ")[0].replace("100", "500")}`} />
                      <span>{r.name}</span>
                      <span className="text-sm font-normal text-gray-500">
                        ({r.driverName} · {r.vehicleDescription || "Vehicle"} · {r.capacity || "?"} pax)
                      </span>
                    </div>
                    <span className="text-sm font-normal text-gray-500">
                      {formatMinutes(r.workStartMinutes || 360)} – {formatMinutes(r.workEndMinutes || 1200)}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {resourceBlocks.length > 0 && resourceBlocks.map((b: any) => (
                    <div key={b.id} className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-sm">
                      <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                      <span className="text-red-700 font-medium">BLOCKED</span>
                      <span className="text-red-600">{b.reason}</span>
                      {b.note && <span className="text-red-500 text-xs">({b.note})</span>}
                    </div>
                  ))}
                  {resourceEntries.length === 0 && resourceBlocks.length === 0 && (
                    <p className="text-sm text-gray-400 italic py-2">No bookings scheduled</p>
                  )}
                  {resourceEntries
                    .sort((a: any, b: any) => (a.pickupTimeMinutes || 0) - (b.pickupTimeMinutes || 0))
                    .map((e: any) => (
                      <DispatchEntry
                        key={e.id}
                        entry={e}
                        resources={activeResources}
                        onAssign={(bookingId, resourceId) => assignResource.mutate({ bookingId, resourceId })}
                        onReassign={(bookingId, newResourceId) => reassignResource.mutate({ bookingId, newResourceId })}
                        onUnassign={(bookingId) => unassignResource.mutate({ bookingId })}
                        colorClass={colorClass}
                      />
                    ))}
                </CardContent>
              </Card>
            );
          })}

          {(!entries || entries.length === 0) && (
            <div className="text-center py-12 text-gray-500">
              <CalendarDays className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No bookings for this date</p>
            </div>
          )}
        </div>
      )}

      {/* Week View */}
      {viewMode === "week" && (
        <div className="overflow-x-auto">
          <div className="min-w-[900px]">
            {/* Day headers */}
            <div className="grid gap-1" style={{ gridTemplateColumns: `180px repeat(7, 1fr)` }}>
              <div className="p-2 text-sm font-medium text-gray-500">Resource</div>
              {weekDates.map((d: string) => (
                <div key={d} className={`p-2 text-sm font-medium text-center rounded-t-lg ${d === getDateStr(new Date()) ? "bg-blue-100 text-blue-800" : "bg-gray-50 text-gray-600"}`}>
                  {new Date(d + "T00:00:00").toLocaleDateString("en-NZ", { weekday: "short", day: "numeric", month: "short" })}
                </div>
              ))}
            </div>

            {/* Resource rows */}
            {activeResources.map((r: any, idx: number) => (
              <div key={r.id} className="grid gap-1 border-b" style={{ gridTemplateColumns: `180px repeat(7, 1fr)` }}>
                <div className="p-2 flex items-start gap-2">
                  <div className={`w-2 h-2 rounded-full mt-1.5 ${RESOURCE_COLORS[idx % RESOURCE_COLORS.length].split(" ")[0].replace("100", "500")}`} />
                  <div>
                    <p className="text-sm font-medium">{r.name}</p>
                    <p className="text-xs text-gray-500">{r.driverName}</p>
                  </div>
                </div>
                {weekDates.map((d: string) => {
                  const dayEntries = entries?.filter((e: any) => e.bookingDate === d && e.resourceId === r.id) || [];
                  const dayBlocks = blocks?.filter((b: any) => {
                    const bStart = new Date(b.startTime).toISOString().split("T")[0];
                    const bEnd = new Date(b.endTime).toISOString().split("T")[0];
                    return b.resourceId === r.id && bStart <= d && bEnd >= d;
                  }) || [];

                  return (
                    <div key={d} className={`p-1 min-h-[60px] ${d === getDateStr(new Date()) ? "bg-blue-50/50" : "bg-white"}`}>
                      {dayBlocks.length > 0 && (
                        <div className="text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded mb-1 truncate">
                          Blocked
                        </div>
                      )}
                      {dayEntries.sort((a: any, b: any) => (a.pickupTimeMinutes || 0) - (b.pickupTimeMinutes || 0)).map((e: any) => (
                        <div
                          key={e.id}
                          className={`text-xs px-1.5 py-1 rounded mb-1 border ${RESOURCE_COLORS[idx % RESOURCE_COLORS.length]} cursor-default`}
                          title={`${e.productName} - ${e.customerName || "Guest"} - ${e.numberOfPassengers} pax`}
                        >
                          <div className="font-medium truncate">
                            {e.pickupTimeMinutes != null ? formatMinutes(e.pickupTimeMinutes) : "TBC"}{" "}
                            {e.productName?.split(" ").slice(0, 3).join(" ")}
                          </div>
                          <div className="text-gray-600 truncate">{e.customerName || "Guest"} · {e.numberOfPassengers}p</div>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            ))}

            {/* Unassigned row */}
            <div className="grid gap-1 border-b bg-amber-50/30" style={{ gridTemplateColumns: `180px repeat(7, 1fr)` }}>
              <div className="p-2 flex items-start gap-2">
                <AlertTriangle className="w-3 h-3 text-amber-600 mt-1" />
                <div>
                  <p className="text-sm font-medium text-amber-800">Unassigned</p>
                </div>
              </div>
              {weekDates.map((d: string) => {
                const dayUnassigned = entries?.filter((e: any) => e.bookingDate === d && !e.resourceId) || [];
                return (
                  <div key={d} className="p-1 min-h-[40px]">
                    {dayUnassigned.map((e: any) => (
                      <div key={e.id} className="text-xs px-1.5 py-1 rounded mb-1 border bg-amber-100 border-amber-300">
                        <div className="font-medium truncate">
                          {e.pickupTimeMinutes != null ? formatMinutes(e.pickupTimeMinutes) : "TBC"}{" "}
                          {e.productName?.split(" ").slice(0, 3).join(" ")}
                        </div>
                        <div className="text-gray-600 truncate">{e.customerName || "Guest"} · {e.numberOfPassengers}p</div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DispatchEntry({ entry, resources, onAssign, onReassign, onUnassign, colorClass }: {
  entry: any;
  resources: any[];
  onAssign: (bookingId: number, resourceId: number) => void;
  onReassign: (bookingId: number, newResourceId: number) => void;
  onUnassign: (bookingId: number) => void;
  colorClass: string;
}) {
  const [showReassign, setShowReassign] = useState(false);

  return (
    <div className={`flex flex-col md:flex-row items-start md:items-center gap-3 px-3 py-2.5 rounded-lg border ${colorClass}`}>
      <div className="flex items-center gap-2 shrink-0">
        <Clock className="w-4 h-4 text-gray-500" />
        <span className="font-mono text-sm font-medium">
          {entry.pickupTimeMinutes != null ? formatMinutes(entry.pickupTimeMinutes) : "TBC"}
        </span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium text-sm">{entry.productName}</span>
          <StatusBadge status={entry.status} />
        </div>
        <div className="text-xs text-gray-600 mt-0.5">
          {entry.customerName || "Guest"} · {entry.numberOfPassengers} pax
          {entry.pickupLocation && <> · <MapPin className="w-3 h-3 inline" /> {entry.pickupLocation}</>}
        </div>
        <div className="text-xs text-gray-400 mt-0.5">
          Ref: {entry.referenceCode}
          {entry.blockStartTime && entry.blockEndTime && (
            <> · Block: {new Date(entry.blockStartTime).toLocaleTimeString("en-NZ", { hour: "2-digit", minute: "2-digit" })} – {new Date(entry.blockEndTime).toLocaleTimeString("en-NZ", { hour: "2-digit", minute: "2-digit" })}</>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        {!entry.resourceId ? (
          <Select onValueChange={(v) => onAssign(entry.id, parseInt(v))}>
            <SelectTrigger className="w-36 h-8 text-xs bg-white">
              <SelectValue placeholder="Assign resource" />
            </SelectTrigger>
            <SelectContent>
              {resources.map((r: any) => (
                <SelectItem key={r.id} value={r.id.toString()} className="text-xs">{r.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <>
            {showReassign ? (
              <div className="flex items-center gap-1">
                <Select onValueChange={(v) => { onReassign(entry.id, parseInt(v)); setShowReassign(false); }}>
                  <SelectTrigger className="w-36 h-8 text-xs bg-white">
                    <SelectValue placeholder="Move to..." />
                  </SelectTrigger>
                  <SelectContent>
                    {resources.filter((r: any) => r.id !== entry.resourceId).map((r: any) => (
                      <SelectItem key={r.id} value={r.id.toString()} className="text-xs">{r.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm" onClick={() => setShowReassign(false)} className="h-8 px-2">
                  <X className="w-3 h-3" />
                </Button>
              </div>
            ) : (
              <>
                <Button variant="outline" size="sm" onClick={() => setShowReassign(true)} className="h-8 text-xs" title="Reassign">
                  <RefreshCw className="w-3 h-3 mr-1" /> Move
                </Button>
                <Button variant="outline" size="sm" onClick={() => onUnassign(entry.id)} className="h-8 text-xs text-red-600 hover:bg-red-50" title="Unassign">
                  <XCircle className="w-3 h-3" />
                </Button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   RESOURCES TAB — Manage driver+vehicle resources and blocks
   ══════════════════════════════════════════════════════════ */
function ResourcesTab() {
  const { data: resources, isLoading, refetch } = trpc.admin.resources.list.useQuery();
  const { data: resourceBlocks, refetch: refetchBlocks } = trpc.admin.resourceBlocks.list.useQuery();
  const createResource = trpc.admin.resources.create.useMutation({ onSuccess: () => { refetch(); toast.success("Resource created"); setShowCreate(false); } });
  const updateResourceMut = trpc.admin.resources.update.useMutation({ onSuccess: () => { refetch(); toast.success("Resource updated"); setEditId(null); } });
  const deleteResourceMut = trpc.admin.resources.delete.useMutation({ onSuccess: () => { refetch(); toast.success("Resource deleted"); } });
  const createBlock = trpc.admin.resourceBlocks.create.useMutation({ onSuccess: () => { refetchBlocks(); toast.success("Block created"); setShowBlockForm(false); } });
  const deleteBlock = trpc.admin.resourceBlocks.delete.useMutation({ onSuccess: () => { refetchBlocks(); toast.success("Block removed"); } });

  const [showCreate, setShowCreate] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [showBlockForm, setShowBlockForm] = useState(false);
  const [form, setForm] = useState({
    name: "", driverName: "", vehicleDescription: "", vehiclePlate: "",
    capacity: 12, colour: "#3b82f6", workStartMinutes: 360, workEndMinutes: 1200,
  });
  const [blockForm, setBlockForm] = useState({
    resourceId: "", startDate: "", startTime: "06:00", endDate: "", endTime: "20:00",
    reason: "maintenance", note: "",
  });

  const resetForm = () => setForm({ name: "", driverName: "", vehicleDescription: "", vehiclePlate: "", capacity: 12, colour: "#3b82f6", workStartMinutes: 360, workEndMinutes: 1200 });

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin" /></div>;

  return (
    <div>
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Resources (Drivers & Vehicles)</h2>
        <div className="flex gap-2 w-full md:w-auto">
          <Button onClick={() => { setShowCreate(true); resetForm(); }} className="bg-[#1e3a5f] text-white flex-1 md:flex-none">
            <Plus className="w-4 h-4 mr-1" /> Add Resource
          </Button>
          <Button variant="outline" onClick={() => setShowBlockForm(true)} className="flex-1 md:flex-none">
            <XCircle className="w-4 h-4 mr-1" /> Add Block
          </Button>
        </div>
      </div>

      {/* Create / Edit Resource Form */}
      <Dialog open={showCreate || editId !== null} onOpenChange={(open) => { if (!open) { setShowCreate(false); setEditId(null); } }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editId ? "Edit Resource" : "Create Resource"}</DialogTitle>
            <DialogDescription>A resource represents a driver + their assigned vehicle</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Resource Name *</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Unit 1" />
              </div>
              <div>
                <Label>Driver Name *</Label>
                <Input value={form.driverName} onChange={(e) => setForm({ ...form, driverName: e.target.value })} placeholder="e.g. John Smith" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Vehicle Description</Label>
                <Input value={form.vehicleDescription} onChange={(e) => setForm({ ...form, vehicleDescription: e.target.value })} placeholder="e.g. Toyota HiAce" />
              </div>
              <div>
                <Label>Vehicle Plate</Label>
                <Input value={form.vehiclePlate} onChange={(e) => setForm({ ...form, vehiclePlate: e.target.value })} placeholder="e.g. ABC123" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label>Capacity</Label>
                <Input type="number" min={1} value={form.capacity} onChange={(e) => setForm({ ...form, capacity: parseInt(e.target.value) || 1 })} />
              </div>
              <div>
                <Label>Work Start</Label>
                <Input type="time" value={formatMinutes(form.workStartMinutes)} onChange={(e) => {
                  const [h, m] = e.target.value.split(":").map(Number);
                  setForm({ ...form, workStartMinutes: h * 60 + m });
                }} />
              </div>
              <div>
                <Label>Work End</Label>
                <Input type="time" value={formatMinutes(form.workEndMinutes)} onChange={(e) => {
                  const [h, m] = e.target.value.split(":").map(Number);
                  setForm({ ...form, workEndMinutes: h * 60 + m });
                }} />
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <Button
                onClick={() => {
                  if (editId) {
                    updateResourceMut.mutate({ id: editId, data: form });
                  } else {
                    createResource.mutate(form);
                  }
                }}
                className="bg-[#1e3a5f] text-white flex-1"
                disabled={!form.name || !form.driverName}
              >
                {editId ? "Update" : "Create"}
              </Button>
              <Button variant="outline" onClick={() => { setShowCreate(false); setEditId(null); }} className="flex-1">Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Block Form */}
      <Dialog open={showBlockForm} onOpenChange={setShowBlockForm}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Block Resource Time</DialogTitle>
            <DialogDescription>Block a resource for maintenance, time-off, or other reasons</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Resource *</Label>
              <Select value={blockForm.resourceId} onValueChange={(v) => setBlockForm({ ...blockForm, resourceId: v })}>
                <SelectTrigger><SelectValue placeholder="Select resource" /></SelectTrigger>
                <SelectContent>
                  {resources?.map((r: any) => (
                    <SelectItem key={r.id} value={r.id.toString()}>{r.name} ({r.driverName})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Start Date *</Label>
                <Input type="date" value={blockForm.startDate} onChange={(e) => setBlockForm({ ...blockForm, startDate: e.target.value, endDate: blockForm.endDate || e.target.value })} />
              </div>
              <div>
                <Label>Start Time</Label>
                <Input type="time" value={blockForm.startTime} onChange={(e) => setBlockForm({ ...blockForm, startTime: e.target.value })} />
              </div>
              <div>
                <Label>End Date *</Label>
                <Input type="date" value={blockForm.endDate} onChange={(e) => setBlockForm({ ...blockForm, endDate: e.target.value })} />
              </div>
              <div>
                <Label>End Time</Label>
                <Input type="time" value={blockForm.endTime} onChange={(e) => setBlockForm({ ...blockForm, endTime: e.target.value })} />
              </div>
            </div>
            <div>
              <Label>Reason *</Label>
              <Select value={blockForm.reason} onValueChange={(v) => setBlockForm({ ...blockForm, reason: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="maintenance">Vehicle Maintenance</SelectItem>
                  <SelectItem value="time_off">Driver Time Off</SelectItem>
                  <SelectItem value="holiday">Holiday</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Note</Label>
              <Input value={blockForm.note} onChange={(e) => setBlockForm({ ...blockForm, note: e.target.value })} placeholder="Optional note..." />
            </div>
            <div className="flex gap-2 pt-2">
              <Button
                onClick={() => {
                  if (!blockForm.resourceId || !blockForm.startDate || !blockForm.endDate) {
                    toast.error("Fill in all required fields");
                    return;
                  }
                  const [sh, sm] = blockForm.startTime.split(":").map(Number);
                  const [eh, em] = blockForm.endTime.split(":").map(Number);
                  const startTime = new Date(`${blockForm.startDate}T${blockForm.startTime}:00+13:00`).getTime();
                  const endTime = new Date(`${blockForm.endDate}T${blockForm.endTime}:00+13:00`).getTime();
                  createBlock.mutate({
                    resourceId: parseInt(blockForm.resourceId),
                    startTime,
                    endTime,
                    reason: blockForm.reason,
                    note: blockForm.note || undefined,
                  });
                }}
                className="bg-red-600 hover:bg-red-700 text-white flex-1"
              >
                <XCircle className="w-4 h-4 mr-1" /> Block Resource
              </Button>
              <Button variant="outline" onClick={() => setShowBlockForm(false)} className="flex-1">Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Resource Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
        {resources?.map((r: any) => (
          <Card key={r.id} className={`${!r.isActive ? "opacity-60" : ""}`}>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-lg">{r.name}</h3>
                    {r.isActive ? (
                      <span className="px-2 py-0.5 rounded text-xs bg-green-100 text-green-700">Active</span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-xs bg-red-100 text-red-700">Inactive</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    <UserCheck className="w-3.5 h-3.5 inline mr-1" />
                    {r.driverName}
                  </p>
                  <p className="text-sm text-gray-500 mt-0.5">
                    <Truck className="w-3.5 h-3.5 inline mr-1" />
                    {r.vehicleDescription || "No vehicle"} {r.vehiclePlate && `(${r.vehiclePlate})`} · {r.capacity} pax
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Working hours: {formatMinutes(r.workStartMinutes || 360)} – {formatMinutes(r.workEndMinutes || 1200)}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button variant="outline" size="sm" onClick={() => {
                    setEditId(r.id);
                    setForm({
                      name: r.name, driverName: r.driverName,
                      vehicleDescription: r.vehicleDescription || "", vehiclePlate: r.vehiclePlate || "",
                      capacity: r.capacity || 12, colour: r.colour || "#3b82f6",
                      workStartMinutes: r.workStartMinutes || 360, workEndMinutes: r.workEndMinutes || 1200,
                    });
                  }}>
                    <Edit className="w-3 h-3" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => {
                    if (confirm("Delete this resource? This cannot be undone.")) deleteResourceMut.mutate({ id: r.id });
                  }} className="text-red-600 hover:bg-red-50">
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {(!resources || resources.length === 0) && (
          <p className="text-gray-500 col-span-2 text-center py-8">No resources created yet.</p>
        )}
      </div>

      {/* Active Blocks */}
      <h3 className="text-lg font-bold text-gray-900 mb-4">Active Resource Blocks</h3>
      <Card>
        <CardContent className="pt-6">
          {!resourceBlocks || resourceBlocks.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No active blocks. All resources are available.</p>
          ) : (
            <div className="space-y-2">
              {resourceBlocks.map((b: any) => {
                const resource = resources?.find((r: any) => r.id === b.resourceId);
                return (
                  <div key={b.id} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 bg-red-50 rounded-lg px-4 py-3">
                    <div className="flex-1">
                      <span className="font-medium text-red-800">{resource?.name || `Resource #${b.resourceId}`}</span>
                      <span className="text-sm text-red-600 ml-2">
                        {new Date(b.startTime).toLocaleString("en-NZ", { dateStyle: "medium", timeStyle: "short" })} –{" "}
                        {new Date(b.endTime).toLocaleString("en-NZ", { dateStyle: "medium", timeStyle: "short" })}
                      </span>
                      <span className="text-sm text-gray-600 ml-2">({b.reason})</span>
                      {b.note && <span className="text-xs text-gray-500 ml-2">{b.note}</span>}
                    </div>
                    <Button variant="outline" size="sm" onClick={() => deleteBlock.mutate({ id: b.id })} className="text-red-600 hover:bg-red-50">
                      Remove
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   BOOKINGS TAB — Updated with resource assignment column
   ══════════════════════════════════════════════════════════ */
function BookingsTab() {
  const { data: bookings, isLoading, refetch } = trpc.admin.bookings.list.useQuery();
  const { data: products } = trpc.admin.products.list.useQuery();
  const { data: resources } = trpc.admin.resources.list.useQuery();
  const updateStatus = trpc.admin.bookings.updateStatus.useMutation({ onSuccess: () => { refetch(); toast.success("Status updated"); } });
  const resendEmail = trpc.admin.bookings.resendEmail.useMutation({ onSuccess: () => { toast.success("Email sent"); } });
  const resendWhatsApp = trpc.admin.bookings.resendWhatsApp.useMutation({
    onSuccess: () => { toast.success("WhatsApp message sent"); },
    onError: (err) => { toast.error(err.message); },
  });
  const createManual = trpc.admin.bookings.createManual.useMutation({ 
    onSuccess: () => { 
      refetch(); 
      toast.success("Booking created successfully");
      setShowCreateForm(false);
      resetForm();
    },
    onError: (err) => toast.error(err.message),
  });
  const deleteBooking = trpc.admin.bookings.delete.useMutation({
    onSuccess: () => { refetch(); toast.success("Booking deleted"); setDeleteId(null); },
    onError: (err) => { toast.error(err.message); setDeleteId(null); },
  });
  const assignResource = trpc.admin.bookingResource.assign.useMutation({
    onSuccess: () => { refetch(); toast.success("Resource assigned"); },
    onError: (err) => toast.error(err.message),
  });
  
  const [filter, setFilter] = useState("all");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    productId: "",
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    bookingDate: "",
    pickupTime: "",
    pickupTimeMinutes: undefined as number | undefined,
    resourceId: undefined as number | undefined,
    numberOfPassengers: 1,
    pickupLocation: "",
    dropoffLocation: "",
    specialRequests: "",
    totalPriceNzdCents: 0,
    amountPaidNzdCents: 0,
    paymentStatus: "unpaid" as "paid" | "deposit" | "unpaid",
    sendEmail: true,
    sendWhatsApp: true,
  });

  const resetForm = () => {
    setFormData({
      productId: "", customerName: "", customerEmail: "", customerPhone: "",
      bookingDate: "", pickupTime: "", pickupTimeMinutes: undefined, resourceId: undefined,
      numberOfPassengers: 1, pickupLocation: "", dropoffLocation: "", specialRequests: "",
      totalPriceNzdCents: 0, amountPaidNzdCents: 0, paymentStatus: "unpaid",
      sendEmail: true, sendWhatsApp: true,
    });
  };

  const handlePickupTimeChange = (timeStr: string) => {
    if (timeStr) {
      const [h, m] = timeStr.split(":").map(Number);
      setFormData({ ...formData, pickupTime: timeStr, pickupTimeMinutes: h * 60 + m });
    } else {
      setFormData({ ...formData, pickupTime: "", pickupTimeMinutes: undefined });
    }
  };

  const handleCreateBooking = async () => {
    if (!formData.productId || !formData.customerName || !formData.customerEmail || !formData.bookingDate || !formData.totalPriceNzdCents) {
      toast.error("Please fill in all required fields");
      return;
    }
    await createManual.mutateAsync({
      productId: parseInt(formData.productId),
      customerName: formData.customerName,
      customerEmail: formData.customerEmail,
      customerPhone: formData.customerPhone || undefined,
      bookingDate: formData.bookingDate,
      pickupTime: formData.pickupTime || undefined,
      pickupTimeMinutes: formData.pickupTimeMinutes,
      resourceId: formData.resourceId,
      numberOfPassengers: formData.numberOfPassengers,
      pickupLocation: formData.pickupLocation || undefined,
      dropoffLocation: formData.dropoffLocation || undefined,
      specialRequests: formData.specialRequests || undefined,
      totalPriceNzdCents: Math.round(formData.totalPriceNzdCents * 100),
      amountPaidNzdCents: Math.round(formData.amountPaidNzdCents * 100),
      paymentStatus: formData.paymentStatus,
      sendEmail: formData.sendEmail,
      sendWhatsApp: formData.sendWhatsApp,
    });
  };

  const filtered = useMemo(() => {
    if (!bookings) return [];
    if (filter === "all") return bookings;
    return bookings.filter((b: any) => b.status === filter);
  }, [bookings, filter]);

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin" /></div>;

  return (
    <div>
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Bookings</h2>
        <Button onClick={() => setShowCreateForm(true)} className="bg-[#1e3a5f] text-white w-full md:w-auto">
          <Plus className="w-4 h-4 mr-1" /> Create Booking
        </Button>
      </div>

      {/* Create Booking Form */}
      <Dialog open={showCreateForm} onOpenChange={setShowCreateForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Manual Booking</DialogTitle>
            <DialogDescription>Enter booking details — resource will be auto-assigned if pickup time is set</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Customer Name *</Label>
                <Input value={formData.customerName} onChange={(e) => setFormData({ ...formData, customerName: e.target.value })} placeholder="John Doe" />
              </div>
              <div>
                <Label>Email *</Label>
                <Input type="email" value={formData.customerEmail} onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })} placeholder="john@example.com" />
              </div>
              <div>
                <Label>Phone</Label>
                <Input value={formData.customerPhone} onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })} placeholder="+64 27 705 0258" />
              </div>
              <div>
                <Label>Product *</Label>
                <Select value={formData.productId} onValueChange={(v) => setFormData({ ...formData, productId: v })}>
                  <SelectTrigger><SelectValue placeholder="Select product" /></SelectTrigger>
                  <SelectContent>
                    {products?.map((p: any) => (
                      <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Booking Date *</Label>
                <Input type="date" value={formData.bookingDate} onChange={(e) => setFormData({ ...formData, bookingDate: e.target.value })} />
              </div>
              <div>
                <Label>Pickup Time</Label>
                <Input type="time" value={formData.pickupTime} onChange={(e) => handlePickupTimeChange(e.target.value)} />
              </div>
              <div>
                <Label>Number of Passengers *</Label>
                <Input type="number" min="1" value={formData.numberOfPassengers} onChange={(e) => setFormData({ ...formData, numberOfPassengers: parseInt(e.target.value) || 1 })} />
              </div>
              <div>
                <Label>Assign Resource (optional)</Label>
                <Select value={formData.resourceId?.toString() || "auto"} onValueChange={(v) => setFormData({ ...formData, resourceId: v === "auto" ? undefined : parseInt(v) })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Auto-assign</SelectItem>
                    {resources?.filter((r: any) => r.isActive).map((r: any) => (
                      <SelectItem key={r.id} value={r.id.toString()}>{r.name} ({r.driverName})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Pickup Location</Label>
                <Input value={formData.pickupLocation} onChange={(e) => setFormData({ ...formData, pickupLocation: e.target.value })} placeholder="Hotel/Address" />
              </div>
              <div>
                <Label>Dropoff Location</Label>
                <Input value={formData.dropoffLocation} onChange={(e) => setFormData({ ...formData, dropoffLocation: e.target.value })} placeholder="Destination" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>Total Price (NZD) *</Label>
                <Input type="number" step="0.01" min="0" value={formData.totalPriceNzdCents} onChange={(e) => setFormData({ ...formData, totalPriceNzdCents: parseFloat(e.target.value) || 0 })} />
              </div>
              <div>
                <Label>Amount Paid (NZD)</Label>
                <Input type="number" step="0.01" min="0" value={formData.amountPaidNzdCents} onChange={(e) => setFormData({ ...formData, amountPaidNzdCents: parseFloat(e.target.value) || 0 })} />
              </div>
              <div>
                <Label>Payment Status</Label>
                <Select value={formData.paymentStatus} onValueChange={(v) => setFormData({ ...formData, paymentStatus: v as any })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unpaid">Unpaid</SelectItem>
                    <SelectItem value="deposit">Deposit</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Special Requests / Notes</Label>
              <Textarea value={formData.specialRequests} onChange={(e) => setFormData({ ...formData, specialRequests: e.target.value })} placeholder="Any special requests..." rows={2} />
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <input type="checkbox" id="sendEmail" checked={formData.sendEmail} onChange={(e) => setFormData({ ...formData, sendEmail: e.target.checked })} className="w-4 h-4" />
                <Label htmlFor="sendEmail" className="mb-0 cursor-pointer flex items-center gap-1">
                  <Mail className="w-4 h-4 text-blue-600" /> Send confirmation email
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="sendWhatsApp" checked={formData.sendWhatsApp} onChange={(e) => setFormData({ ...formData, sendWhatsApp: e.target.checked })} className="w-4 h-4" />
                <Label htmlFor="sendWhatsApp" className="mb-0 cursor-pointer flex items-center gap-1">
                  <MessageSquare className="w-4 h-4 text-green-600" /> Send WhatsApp confirmation
                  {!formData.customerPhone && formData.sendWhatsApp && (
                    <span className="text-xs text-amber-600 ml-1">(requires phone number)</span>
                  )}
                </Label>
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <Button onClick={handleCreateBooking} className="bg-[#1e3a5f] text-white flex-1" disabled={createManual.isPending}>
                {createManual.isPending ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Plus className="w-4 h-4 mr-1" />}
                Create Booking
              </Button>
              <Button variant="outline" onClick={() => { setShowCreateForm(false); resetForm(); }} className="flex-1">Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Filter Buttons */}
      <div className="flex flex-wrap gap-2 mb-6">
        {["all", "pending", "confirmed", "completed", "cancelled"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded text-sm capitalize whitespace-nowrap ${
              filter === f ? "bg-[#1e3a5f] text-white" : "bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-3 py-3 text-left font-medium text-gray-600">Ref</th>
              <th className="px-3 py-3 text-left font-medium text-gray-600">Service</th>
              <th className="px-3 py-3 text-left font-medium text-gray-600">Customer</th>
              <th className="px-3 py-3 text-left font-medium text-gray-600">Date / Time</th>
              <th className="px-3 py-3 text-left font-medium text-gray-600">Pax</th>
              <th className="px-3 py-3 text-left font-medium text-gray-600">Resource</th>
              <th className="px-3 py-3 text-left font-medium text-gray-600">Total</th>
              <th className="px-3 py-3 text-left font-medium text-gray-600">Status</th>
              <th className="px-3 py-3 text-left font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.length === 0 ? (
              <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">No bookings found</td></tr>
            ) : (
              filtered.map((b: any) => (
                <tr key={b.id} className="hover:bg-gray-50">
                  <td className="px-3 py-3 font-mono text-xs">{b.referenceCode}</td>
                  <td className="px-3 py-3 text-xs">{b.product?.name || "—"}</td>
                  <td className="px-3 py-3">
                    {b.customerName || "—"}
                    <br /><span className="text-xs text-gray-500">{b.customerEmail}</span>
                  </td>
                  <td className="px-3 py-3">
                    {b.bookingDate}
                    {b.pickupTimeMinutes != null && (
                      <span className="text-xs text-blue-600 ml-1">{formatMinutes(b.pickupTimeMinutes)}</span>
                    )}
                  </td>
                  <td className="px-3 py-3">{b.numberOfPassengers}</td>
                  <td className="px-3 py-3">
                    {b.resource ? (
                      <span className="text-xs bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded">{b.resource.name}</span>
                    ) : b.pickupTimeMinutes != null ? (
                      <Select onValueChange={(v) => assignResource.mutate({ bookingId: b.id, resourceId: parseInt(v) })}>
                        <SelectTrigger className="w-28 h-7 text-xs">
                          <SelectValue placeholder="Assign" />
                        </SelectTrigger>
                        <SelectContent>
                          {resources?.filter((r: any) => r.isActive).map((r: any) => (
                            <SelectItem key={r.id} value={r.id.toString()} className="text-xs">{r.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <span className="text-xs text-gray-400">No time set</span>
                    )}
                  </td>
                  <td className="px-3 py-3">${(b.totalPriceNzdCents / 100).toLocaleString()}</td>
                  <td className="px-3 py-3">
                    <StatusBadge status={b.status} />
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex gap-1">
                      <Select value={b.status} onValueChange={(v) => updateStatus.mutate({ id: b.id, status: v as any })}>
                        <SelectTrigger className="w-24 h-7 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {["pending", "confirmed", "completed", "cancelled", "refunded"].map((s) => (
                            <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button variant="outline" size="sm" onClick={() => resendEmail.mutate({ id: b.id })} title="Resend email" className="h-7 w-7 p-0">
                        <Mail className="w-3 h-3" />
                      </Button>
                      <Button
                        variant="outline" size="sm"
                        onClick={() => resendWhatsApp.mutate({ id: b.id })}
                        title={b.customerPhone ? "Resend WhatsApp" : "No phone number"}
                        disabled={!b.customerPhone || resendWhatsApp.isPending}
                        className="h-7 w-7 p-0 text-green-600 hover:text-green-700 hover:bg-green-50 border-green-200 disabled:opacity-40"
                      >
                        <MessageSquare className="w-3 h-3" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setDeleteId(b.id)} title="Delete" className="h-7 w-7 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200">
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteId !== null} onOpenChange={(open) => { if (!open) setDeleteId(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Booking</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this booking? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => { if (deleteId !== null) deleteBooking.mutate({ id: deleteId }); }}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {deleteBooking.isPending ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Trash2 className="w-4 h-4 mr-1" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/* ── Products Tab ─────────────────────────────────────── */
function ProductsTab() {
  const { data: products, isLoading, refetch } = trpc.admin.products.list.useQuery();
  const updateProduct = trpc.admin.products.update.useMutation({ onSuccess: () => { refetch(); toast.success("Product updated"); } });
  const [editId, setEditId] = useState<number | null>(null);
  const [editData, setEditData] = useState<any>({});

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin" /></div>;

  const startEdit = (p: any) => {
    setEditId(p.id);
    setEditData({ name: p.name, description: p.description, maxBookingsPerDay: p.maxBookingsPerDay, isActive: p.isActive });
  };

  const saveEdit = () => {
    if (editId) {
      updateProduct.mutate({ id: editId, data: editData });
      setEditId(null);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Tours & Transfers</h2>
      <div className="space-y-4">
        {products?.map((p: any) => (
          <Card key={p.id}>
            <CardContent className="pt-6">
              {editId === p.id ? (
                <div className="space-y-3">
                  <Input value={editData.name} onChange={(e) => setEditData({ ...editData, name: e.target.value })} placeholder="Name" />
                  <Textarea value={editData.description || ""} onChange={(e) => setEditData({ ...editData, description: e.target.value })} placeholder="Description" rows={2} />
                  <div className="flex flex-col md:flex-row gap-3 items-start md:items-center">
                    <Label>Max bookings/day:</Label>
                    <Input type="number" className="w-24" value={editData.maxBookingsPerDay} onChange={(e) => setEditData({ ...editData, maxBookingsPerDay: parseInt(e.target.value) || 0 })} />
                    <Label className="md:ml-4">Active:</Label>
                    <input type="checkbox" checked={editData.isActive} onChange={(e) => setEditData({ ...editData, isActive: e.target.checked })} />
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={saveEdit} className="bg-[#1e3a5f] text-white" size="sm">Save</Button>
                    <Button variant="outline" onClick={() => setEditId(null)} size="sm">Cancel</Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col md:flex-row items-start md:items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-lg">{p.name}</h3>
                      <span className={`px-2 py-0.5 rounded text-xs ${p.type === "tour" ? "bg-blue-100 text-blue-700" : "bg-green-100 text-green-700"}`}>{p.type}</span>
                      {!p.isActive && <span className="px-2 py-0.5 rounded text-xs bg-red-100 text-red-700">Inactive</span>}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">{p.slug} | Max {p.maxBookingsPerDay || "unlimited"} bookings/day</p>
                    {p.pricingTiers && p.pricingTiers.length > 0 && (
                      <div className="flex flex-wrap gap-3 mt-2">
                        {p.pricingTiers.map((t: any) => (
                          <span key={t.id} className="text-xs bg-gray-100 px-2 py-1 rounded">
                            {t.label}: ${(t.priceNzdCents / 100).toLocaleString()}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <Button variant="outline" size="sm" onClick={() => startEdit(p)} className="whitespace-nowrap">
                    <Edit className="w-4 h-4 mr-1" /> Edit
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ── Availability Tab ─────────────────────────────────── */
function AvailabilityTab() {
  const { data: products } = trpc.admin.products.list.useQuery();
  const { data: blocked, refetch } = trpc.admin.availability.list.useQuery({});
  const blockDate = trpc.admin.availability.block.useMutation({ onSuccess: () => { refetch(); toast.success("Date blocked"); } });
  const unblockDate = trpc.admin.availability.unblock.useMutation({ onSuccess: () => { refetch(); toast.success("Date unblocked"); } });

  const [selectedProduct, setSelectedProduct] = useState<string>("all");
  const [dateToBlock, setDateToBlock] = useState("");
  const [blockNote, setBlockNote] = useState("");

  const handleBlock = () => {
    if (!dateToBlock) { toast.error("Select a date"); return; }
    blockDate.mutate({
      date: dateToBlock,
      productId: selectedProduct !== "all" ? parseInt(selectedProduct) : undefined,
      note: blockNote || undefined,
    });
    setDateToBlock("");
    setBlockNote("");
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Availability Management</h2>

      <Card className="mb-6">
        <CardHeader><CardTitle>Block a Date</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <Label>Date</Label>
              <Input type="date" value={dateToBlock} onChange={(e) => setDateToBlock(e.target.value)} />
            </div>
            <div>
              <Label>Product (optional)</Label>
              <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Products (Global Block)</SelectItem>
                  {products?.map((p: any) => (
                    <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Note</Label>
              <Input value={blockNote} onChange={(e) => setBlockNote(e.target.value)} placeholder="e.g. Public holiday" />
            </div>
          </div>
          <Button onClick={handleBlock} className="bg-red-600 hover:bg-red-700 text-white">
            <XCircle className="w-4 h-4 mr-1" /> Block Date
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Blocked Dates</CardTitle></CardHeader>
        <CardContent>
          {!blocked || blocked.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No blocked dates. All dates are available by default.</p>
          ) : (
            <div className="space-y-2">
              {blocked.map((b: any, i: number) => (
                <div key={i} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-red-50 rounded-lg px-4 py-3">
                  <div className="flex-1">
                    <span className="font-medium">{b.date}</span>
                    {b.productId && <span className="text-sm text-gray-500 ml-2">Product #{b.productId}</span>}
                    {b.note && <span className="text-sm text-gray-500 ml-2">— {b.note}</span>}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => unblockDate.mutate({ date: b.date, productId: b.productId || undefined })}
                    className="whitespace-nowrap"
                  >
                    Unblock
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/* ── Vehicles Tab ─────────────────────────────────────── */
function VehiclesTab() {
  const { data: vehicles, isLoading, refetch } = trpc.admin.vehicles.list.useQuery();
  const createVehicle = trpc.admin.vehicles.create.useMutation({ onSuccess: () => { refetch(); toast.success("Vehicle added"); setShowCreate(false); } });
  const updateVehicle = trpc.admin.vehicles.update.useMutation({ onSuccess: () => { refetch(); toast.success("Vehicle updated"); setEditId(null); } });
  const deleteVehicle = trpc.admin.vehicles.delete.useMutation({ onSuccess: () => { refetch(); toast.success("Vehicle deleted"); } });

  const [showCreate, setShowCreate] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", type: "sedan", capacity: 4, description: "" });

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin" /></div>;

  return (
    <div>
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Vehicles</h2>
        <Button onClick={() => { setShowCreate(true); setForm({ name: "", type: "sedan", capacity: 4, description: "" }); }} className="bg-[#1e3a5f] text-white w-full md:w-auto">
          <Plus className="w-4 h-4 mr-1" /> Add Vehicle
        </Button>
      </div>

      {(showCreate || editId) && (
        <Card className="mb-6">
          <CardContent className="pt-6 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label>Name</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Premium SUV" />
              </div>
              <div>
                <Label>Type</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sedan">Sedan</SelectItem>
                    <SelectItem value="suv">SUV</SelectItem>
                    <SelectItem value="van">Van</SelectItem>
                    <SelectItem value="minibus">Minibus</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Capacity</Label>
              <Input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: parseInt(e.target.value) || 1 })} />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => {
                  if (editId) {
                    updateVehicle.mutate({ id: editId, data: form });
                  } else {
                    createVehicle.mutate({ ...form, isActive: true });
                  }
                }}
                className="bg-[#1e3a5f] text-white"
              >
                {editId ? "Update" : "Create"}
              </Button>
              <Button variant="outline" onClick={() => { setShowCreate(false); setEditId(null); }}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {vehicles?.map((v: any) => (
          <Card key={v.id}>
            <CardContent className="pt-6 flex flex-col md:flex-row items-start md:items-start justify-between gap-4">
              <div className="flex-1">
                <h3 className="font-semibold">{v.name}</h3>
                <p className="text-sm text-gray-500">{v.type} — {v.capacity} passengers</p>
                {v.description && <p className="text-sm text-gray-600 mt-1">{v.description}</p>}
              </div>
              <div className="flex gap-1 w-full md:w-auto">
                <Button variant="outline" size="sm" onClick={() => { setEditId(v.id); setForm({ name: v.name, type: v.type, capacity: v.capacity, description: v.description || "" }); }} className="flex-1 md:flex-none">
                  <Edit className="w-3 h-3" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => { if (confirm("Delete this vehicle?")) deleteVehicle.mutate({ id: v.id }); }} className="flex-1 md:flex-none">
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {(!vehicles || vehicles.length === 0) && (
          <p className="text-gray-500 col-span-1 md:col-span-2 text-center py-8">No vehicles added yet.</p>
        )}
      </div>
    </div>
  );
}

/* ── Customers Tab ────────────────────────────────────── */
function CustomersTab() {
  const { data: customers, isLoading } = trpc.admin.customers.list.useQuery();

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin" /></div>;

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Customers</h2>
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Name</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Email</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Phone</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Bookings</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {(!customers || customers.length === 0) ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">No customers yet</td></tr>
            ) : (
              customers.map((c: any) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{c.name}</td>
                  <td className="px-4 py-3">{c.email}</td>
                  <td className="px-4 py-3">{c.phone || "—"}</td>
                  <td className="px-4 py-3">{c.totalBookings}</td>
                  <td className="px-4 py-3 text-gray-500">{new Date(c.createdAt).toLocaleDateString("en-NZ")}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}


/* ═══════════════════════════════════════════════════════════════════════════ */
/* PARTNERS TAB — Admin Partner Management                                    */
/* ═══════════════════════════════════════════════════════════════════════════ */

function PartnersTab() {
  const [view, setView] = useState<"list" | "bookings" | "detail">("list");
  const [selectedPartnerId, setSelectedPartnerId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h2 className="text-2xl font-bold text-gray-800">Partner Management</h2>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => { setView("list"); setSelectedPartnerId(null); }}
            className={`px-3 py-1.5 text-xs rounded-full font-medium transition-colors ${
              view === "list" ? "bg-[#1e3a5f] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            <Handshake className="w-3 h-3 inline mr-1" />Partners
          </button>
          <button
            onClick={() => { setView("bookings"); setSelectedPartnerId(null); }}
            className={`px-3 py-1.5 text-xs rounded-full font-medium transition-colors ${
              view === "bookings" ? "bg-[#1e3a5f] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            <CalendarDays className="w-3 h-3 inline mr-1" />All Bookings
          </button>
        </div>
      </div>

      {view === "list" && (
        <PartnerListView
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          onSelectPartner={(id) => { setSelectedPartnerId(id); setView("detail"); }}
        />
      )}
      {view === "bookings" && <PartnerBookingsView />}
      {view === "detail" && selectedPartnerId && (
        <PartnerDetailView
          partnerId={selectedPartnerId}
          onBack={() => { setView("list"); setSelectedPartnerId(null); }}
        />
      )}
    </div>
  );
}

/* ── Partner List ──────────────────────────────────────── */

function PartnerListView({
  statusFilter,
  setStatusFilter,
  onSelectPartner,
}: {
  statusFilter: string;
  setStatusFilter: (s: string) => void;
  onSelectPartner: (id: number) => void;
}) {
  const { data: partners, isLoading } = trpc.partner.adminList.useQuery();
  const utils = trpc.useUtils();
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const approve = trpc.partner.adminApprove.useMutation({
    onSuccess: () => { toast.success("Partner approved"); utils.partner.adminList.invalidate(); },
    onError: (e) => toast.error(e.message),
  });
  const reject = trpc.partner.adminReject.useMutation({
    onSuccess: () => { toast.success("Partner rejected"); utils.partner.adminList.invalidate(); },
    onError: (e) => toast.error(e.message),
  });
  const suspend = trpc.partner.adminSuspend.useMutation({
    onSuccess: () => { toast.success("Partner suspended"); utils.partner.adminList.invalidate(); },
    onError: (e) => toast.error(e.message),
  });
  const deletePartner = trpc.partner.adminDeletePartner.useMutation({
    onSuccess: () => { toast.success("Partner deleted"); utils.partner.adminList.invalidate(); },
    onError: (e) => toast.error(e.message),
  });

  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-[#1e3a5f]" /></div>;
  }

  const allPartners = partners ?? [];
  const filtered = statusFilter === "all" ? allPartners : allPartners.filter((p: any) => p.status === statusFilter);
  const pendingCount = allPartners.filter((p: any) => p.status === "pending").length;

  return (
    <>
    <div className="space-y-4">
      {/* Status filter */}
      <div className="flex gap-2 flex-wrap">
        {["all", "pending", "approved", "rejected", "suspended"].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 text-xs rounded-full font-medium transition-colors ${
              statusFilter === s ? "bg-[#1e3a5f] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {s === "all" ? `All (${allPartners.length})` : `${s.charAt(0).toUpperCase() + s.slice(1)}${s === "pending" ? ` (${pendingCount})` : ""}`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card><CardContent className="p-8 text-center text-gray-500">No partners found</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((p: any) => (
            <Card key={p.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-gray-900">{p.businessName}</h3>
                      <PartnerStatusBadge status={p.status} />
                      <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full capitalize">{p.partnerType}</span>
                      {p.tier && (
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold uppercase ${
                          p.tier === "platinum" ? "bg-purple-100 text-purple-700" :
                          p.tier === "gold" ? "bg-amber-100 text-amber-700" :
                          "bg-slate-100 text-slate-500"
                        }`}>{p.tier}</span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500 mt-1">
                      <span>{p.contactPerson}</span>
                      <span>{p.email}</span>
                      {p.phone && <span>{p.phone}</span>}
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400 mt-1">
                      <span>Commission: {p.defaultCommissionPercent}%</span>
                      <span>Bookings: {p.stats.totalBookings}</span>
                      <span>Revenue: ${(p.stats.totalRetailCents / 100).toFixed(0)}</span>
                      <span>Commission: ${(p.stats.totalCommissionCents / 100).toFixed(0)}</span>
                      {p.canPayLater && <span className="text-green-600">Invoice enabled</span>}
                    </div>
                  </div>
                  <div className="flex gap-2 flex-wrap shrink-0">
                    <Button size="sm" variant="outline" onClick={() => onSelectPartner(p.id)}>
                      <Edit className="w-3 h-3 mr-1" /> Manage
                    </Button>
                    {p.status === "pending" && (
                      <>
                        <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" onClick={() => approve.mutate({ partnerId: p.id })}>
                          <CheckCircle className="w-3 h-3 mr-1" /> Approve
                        </Button>
                        <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => reject.mutate({ partnerId: p.id })}>
                          <XCircle className="w-3 h-3 mr-1" /> Reject
                        </Button>
                      </>
                    )}
                    {p.status === "approved" && (
                      <Button size="sm" variant="outline" className="text-orange-600 border-orange-200 hover:bg-orange-50" onClick={() => suspend.mutate({ partnerId: p.id })}>
                        Suspend
                      </Button>
                    )}
                    {(p.status === "rejected" || p.status === "suspended") && (
                      <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" onClick={() => approve.mutate({ partnerId: p.id })}>
                        Re-approve
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-600 border-red-200 hover:bg-red-50"
                      onClick={() => setDeleteConfirmId(p.id)}
                    >
                      <Trash2 className="w-3 h-3 mr-1" /> Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
      <AlertDialog open={deleteConfirmId !== null} onOpenChange={(open) => { if (!open) setDeleteConfirmId(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Partner?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the partner account and all associated data including commissions and booking history. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={() => {
                if (deleteConfirmId !== null) {
                  deletePartner.mutate({ partnerId: deleteConfirmId });
                  setDeleteConfirmId(null);
                }
              }}
            >
              Delete Partner
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/* ── Partner Detail / Edit ──────────────────────────────── */

function PartnerDetailView({ partnerId, onBack }: { partnerId: number; onBack: () => void }) {
  const { data: partners } = trpc.partner.adminList.useQuery();
  const { data: commissions, isLoading: commissionsLoading } = trpc.partner.adminGetCommissions.useQuery({ partnerId });
  const { data: services } = trpc.partner.services.useQuery();
  const utils = trpc.useUtils();

  const partner = partners?.find((p: any) => p.id === partnerId);

  const [editForm, setEditForm] = useState({
    defaultCommissionPercent: "",
    tier: "silver" as "silver" | "gold" | "platinum",
    canPayLater: false,
    notes: "",
  });
  const [editInit, setEditInit] = useState(false);
  const [newCommProductId, setNewCommProductId] = useState("");
  const [newCommPercent, setNewCommPercent] = useState("");

  useEffect(() => {
    if (partner && !editInit) {
      setEditForm({
        defaultCommissionPercent: partner.defaultCommissionPercent.toString(),
        tier: partner.tier || "silver",
        canPayLater: partner.canPayLater,
        notes: partner.notes || "",
      });
      setEditInit(true);
    }
  }, [partner, editInit]);

  const updatePartner = trpc.partner.adminUpdatePartner.useMutation({
    onSuccess: () => { toast.success("Partner updated"); utils.partner.adminList.invalidate(); },
    onError: (e) => toast.error(e.message),
  });
  const setCommission = trpc.partner.adminSetCommission.useMutation({
    onSuccess: () => { toast.success("Commission set"); utils.partner.adminGetCommissions.invalidate(); },
    onError: (e) => toast.error(e.message),
  });
  const deleteCommission = trpc.partner.adminDeleteCommission.useMutation({
    onSuccess: () => { toast.success("Commission removed"); utils.partner.adminGetCommissions.invalidate(); },
    onError: (e) => toast.error(e.message),
  });

  if (!partner) {
    return <div className="text-center py-12 text-gray-500">Partner not found</div>;
  }

  const handleSave = () => {
    const commPercent = parseFloat(editForm.defaultCommissionPercent);
    if (isNaN(commPercent) || commPercent < 0 || commPercent > 100) {
      toast.error("Commission must be between 0 and 100");
      return;
    }
    updatePartner.mutate({
      partnerId,
      defaultCommissionPercent: commPercent,
      tier: editForm.tier,
      canPayLater: editForm.canPayLater,
      notes: editForm.notes,
    });
  };

  const handleAddCommission = () => {
    const productId = parseInt(newCommProductId);
    const percent = parseFloat(newCommPercent);
    if (!productId || isNaN(percent) || percent < 0 || percent > 100) {
      toast.error("Select a product and enter a valid commission %");
      return;
    }
    setCommission.mutate({ partnerId, productId, commissionPercent: percent });
    setNewCommProductId("");
    setNewCommPercent("");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={onBack}>
          <ChevronLeft className="w-4 h-4 mr-1" /> Back
        </Button>
        <h3 className="text-xl font-bold text-gray-900">{partner.businessName}</h3>
        <PartnerStatusBadge status={partner.status} />
        {partner.tier && (
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase ${
            partner.tier === "platinum" ? "bg-purple-100 text-purple-700" :
            partner.tier === "gold" ? "bg-amber-100 text-amber-700" :
            "bg-slate-100 text-slate-600"
          }`}>
            {partner.tier}
          </span>
        )}
      </div>

      {/* Partner settings */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Partner Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Contact Person</p>
              <p className="font-medium">{partner.contactPerson}</p>
            </div>
            <div>
              <p className="text-gray-500">Email</p>
              <p className="font-medium">{partner.email}</p>
            </div>
            <div>
              <p className="text-gray-500">Phone</p>
              <p className="font-medium">{partner.phone || "—"}</p>
            </div>
            <div>
              <p className="text-gray-500">Type</p>
              <p className="font-medium capitalize">{partner.partnerType}</p>
            </div>
          </div>

          <div className="border-t pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <Label className="text-gray-700 font-medium flex items-center gap-1">
                <Percent className="w-3.5 h-3.5" /> Default Commission %
              </Label>
              <Input
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={editForm.defaultCommissionPercent}
                onChange={(e) => setEditForm((f) => ({ ...f, defaultCommissionPercent: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700 font-medium">Partner Tier</Label>
              <Select value={editForm.tier} onValueChange={(v) => setEditForm((f) => ({ ...f, tier: v as any }))}>
                <SelectTrigger className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="silver">Silver</SelectItem>
                  <SelectItem value="gold">Gold</SelectItem>
                  <SelectItem value="platinum">Platinum</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-400">
                {editForm.tier === "platinum" ? "Best rates, priority support" : editForm.tier === "gold" ? "Preferred rates, faster payouts" : "Standard rates"}
              </p>
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700 font-medium flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" /> Invoice / Pay Later
              </Label>
              <div className="flex items-center gap-2 h-10">
                <input
                  type="checkbox"
                  checked={editForm.canPayLater}
                  onChange={(e) => setEditForm((f) => ({ ...f, canPayLater: e.target.checked }))}
                  className="w-4 h-4"
                />
                <span className="text-sm text-gray-600">Enable invoice payments</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700 font-medium">Admin Notes</Label>
              <Input
                placeholder="Internal notes..."
                value={editForm.notes}
                onChange={(e) => setEditForm((f) => ({ ...f, notes: e.target.value }))}
              />
            </div>
          </div>

          <Button onClick={handleSave} disabled={updatePartner.isPending} className="bg-[#1e3a5f] hover:bg-[#16304f] text-white">
            {updatePartner.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : null}
            Save Changes
          </Button>
        </CardContent>
      </Card>

      {/* Per-product commissions */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Per-Service Commission Overrides</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-500">
            Override the default {partner.defaultCommissionPercent}% commission for specific services.
          </p>

          {commissionsLoading ? (
            <Loader2 className="w-5 h-5 animate-spin text-[#1e3a5f]" />
          ) : (commissions ?? []).length > 0 ? (
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <table className="w-full text-sm min-w-[400px]">
                <thead>
                  <tr className="border-b text-left text-gray-500">
                    <th className="pb-2 pl-4 sm:pl-0 font-medium">Service</th>
                    <th className="pb-2 font-medium">Commission %</th>
                    <th className="pb-2 font-medium pr-4 sm:pr-0"></th>
                  </tr>
                </thead>
                <tbody>
                  {(commissions ?? []).map((c: any) => (
                    <tr key={c.id} className="border-b last:border-0">
                      <td className="py-2 pl-4 sm:pl-0">Product #{c.productId}</td>
                      <td className="py-2 font-semibold">{c.commissionPercent}%</td>
                      <td className="py-2 pr-4 sm:pr-0 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600"
                          onClick={() => deleteCommission.mutate({ id: c.id })}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-gray-400">No overrides — using default {partner.defaultCommissionPercent}% for all services.</p>
          )}

          {/* Add new override */}
          <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t">
            <select
              value={newCommProductId}
              onChange={(e) => setNewCommProductId(e.target.value)}
              className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm flex-1"
            >
              <option value="">Select service…</option>
              {(services ?? []).map((s: any) => (
                <option key={s.product.id} value={s.product.id}>{s.product.name}</option>
              ))}
            </select>
            <Input
              type="number"
              min="0"
              max="100"
              step="0.5"
              placeholder="Commission %"
              value={newCommPercent}
              onChange={(e) => setNewCommPercent(e.target.value)}
              className="w-32"
            />
            <Button size="sm" onClick={handleAddCommission} className="bg-[#1e3a5f] hover:bg-[#16304f] text-white">
              <Plus className="w-3 h-3 mr-1" /> Add
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Booking Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-gray-900">{partner.stats.totalBookings}</p>
              <p className="text-xs text-gray-500">Total Bookings</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">${(partner.stats.totalRetailCents / 100).toFixed(0)}</p>
              <p className="text-xs text-gray-500">Retail Revenue</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">${(partner.stats.totalCommissionCents / 100).toFixed(0)}</p>
              <p className="text-xs text-gray-500">Commission Earned</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">${(partner.stats.totalNetCents / 100).toFixed(0)}</p>
              <p className="text-xs text-gray-500">Net Collected</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/* ── Partner Bookings (Admin View) ──────────────────────── */

function PartnerBookingsView() {
  const { data: bookings, isLoading } = trpc.partner.adminAllBookings.useQuery();
  const { data: exportData } = trpc.partner.adminExportBookings.useQuery();
  const utils = trpc.useUtils();
  const [statusFilter, setStatusFilter] = useState("all");

  const updateStatus = trpc.partner.adminUpdateBookingStatus.useMutation({
    onSuccess: () => { toast.success("Status updated"); utils.partner.adminAllBookings.invalidate(); },
    onError: (e) => toast.error(e.message),
  });
  const markPaid = trpc.partner.adminMarkPaid.useMutation({
    onSuccess: () => { toast.success("Marked as paid"); utils.partner.adminAllBookings.invalidate(); },
    onError: (e) => toast.error(e.message),
  });

  const handleExportCSV = () => {
    if (!exportData || exportData.length === 0) {
      toast.error("No data to export");
      return;
    }
    const headers = [
      "Reference", "Partner", "Service Date", "Customer", "Email", "Phone",
      "Passengers", "Retail Price (NZD)", "Commission %", "Net Price (NZD)",
      "Commission (NZD)", "Payment Method", "Payment Status", "Status", "Created"
    ];
    const rows = exportData.map((b: any) => [
      b.referenceCode,
      b.partnerName,
      b.serviceDate,
      b.customerName,
      b.customerEmail || "",
      b.customerPhone || "",
      b.passengers,
      b.retailPrice,
      b.commissionPercent,
      b.netPrice,
      b.commissionAmount,
      b.paymentMethod,
      b.paymentStatus,
      b.status,
      new Date(b.createdAt).toLocaleDateString("en-NZ"),
    ]);
    const csv = [headers, ...rows].map((r) => r.map((c: any) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `partner-bookings-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported");
  };

  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-[#1e3a5f]" /></div>;
  }

  const allBookings = bookings ?? [];
  const filtered = statusFilter === "all" ? allBookings : allBookings.filter((b: any) => b.status === statusFilter);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex gap-2 flex-wrap">
          {["all", "pending", "confirmed", "completed", "cancelled"].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 text-xs rounded-full font-medium transition-colors ${
                statusFilter === s ? "bg-[#1e3a5f] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
        <Button size="sm" variant="outline" onClick={handleExportCSV}>
          <Download className="w-3 h-3 mr-1" /> Export CSV
        </Button>
      </div>

      {filtered.length === 0 ? (
        <Card><CardContent className="p-8 text-center text-gray-500">No partner bookings found</CardContent></Card>
      ) : (
        <div className="overflow-x-auto bg-white rounded-xl shadow">
          <table className="w-full text-sm min-w-[800px]">
            <thead>
              <tr className="border-b bg-gray-50 text-left text-gray-500">
                <th className="px-4 py-3 font-medium">Ref</th>
                <th className="px-4 py-3 font-medium">Partner</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Pax</th>
                <th className="px-4 py-3 font-medium">Retail</th>
                <th className="px-4 py-3 font-medium">Net</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b: any) => (
                <tr key={b.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs">{b.referenceCode}</td>
                  <td className="px-4 py-3 font-medium">{b.partnerName}</td>
                  <td className="px-4 py-3">{b.serviceDate}</td>
                  <td className="px-4 py-3">{b.customerName}</td>
                  <td className="px-4 py-3">{b.numberOfPassengers}</td>
                  <td className="px-4 py-3">${(b.retailPriceNzdCents / 100).toFixed(0)}</td>
                  <td className="px-4 py-3 font-semibold text-green-600">${(b.netPriceNzdCents / 100).toFixed(0)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                      b.paymentStatus === "paid" ? "bg-green-100 text-green-700"
                        : b.paymentStatus === "invoiced" ? "bg-purple-100 text-purple-700"
                        : "bg-orange-100 text-orange-700"
                    }`}>
                      {b.paymentStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 text-xs rounded-full font-medium capitalize ${
                      b.status === "confirmed" ? "bg-green-100 text-green-700"
                        : b.status === "completed" ? "bg-blue-100 text-blue-700"
                        : b.status === "cancelled" ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {b.status === "pending" && (
                        <Button size="sm" variant="outline" className="text-xs h-7 px-2"
                          onClick={() => updateStatus.mutate({ bookingId: b.id, status: "confirmed" })}>
                          Confirm
                        </Button>
                      )}
                      {b.status === "confirmed" && (
                        <Button size="sm" variant="outline" className="text-xs h-7 px-2"
                          onClick={() => updateStatus.mutate({ bookingId: b.id, status: "completed" })}>
                          Complete
                        </Button>
                      )}
                      {b.paymentStatus !== "paid" && (
                        <Button size="sm" variant="outline" className="text-xs h-7 px-2 text-green-600"
                          onClick={() => markPaid.mutate({ bookingId: b.id })}>
                          Mark Paid
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function PartnerStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
    suspended: "bg-orange-100 text-orange-700",
  };
  return (
    <span className={`px-2 py-0.5 text-xs rounded-full font-medium capitalize ${styles[status] ?? "bg-gray-100 text-gray-600"}`}>
      {status}
    </span>
  );
}
