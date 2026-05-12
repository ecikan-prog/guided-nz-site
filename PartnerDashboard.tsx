import { useState, useEffect, useMemo } from "react";
import { useLocation, useSearch } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Loader2, LogOut, Menu, X, LayoutDashboard, ShoppingCart, ClipboardList,
  DollarSign, Users, TrendingUp, Calendar, Clock, MapPin, User, Mail, Phone,
  CreditCard, FileText, CheckCircle, AlertCircle, Handshake, ChevronRight,
} from "lucide-react";

const LOGO_URL =
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/4mekTYa8oNeBUfKQ3cnK9q/guided-nz-logo_186ccee0.jpg";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "services", label: "Services & Rates", icon: DollarSign },
  { id: "book", label: "New Booking", icon: ShoppingCart },
  { id: "bookings", label: "My Bookings", icon: ClipboardList },
];

function formatPrice(cents: number) {
  return `$${Math.round(cents / 100).toLocaleString("en-NZ")}`;
}

export default function PartnerDashboard() {
  const [, navigate] = useLocation();
  const searchStr = useSearch();
  const searchParams = useMemo(() => new URLSearchParams(searchStr), [searchStr]);
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Session check
  const { data: session, isLoading: sessionLoading } = trpc.partner.checkSession.useQuery(undefined, {
    retry: 2,
    retryDelay: 500,
  });

  const logout = trpc.partner.logout.useMutation({
    onSuccess: () => { window.location.href = "/partner/login"; },
  });

  // Payment success/cancel toast
  useEffect(() => {
    const payment = searchParams.get("payment");
    const ref = searchParams.get("ref");
    if (payment === "success") {
      toast.success(`Payment successful${ref ? ` for ${ref}` : ""}!`);
    } else if (payment === "cancelled") {
      toast.info("Payment was cancelled.");
    }
  }, [searchParams]);

  // Redirect if not authenticated
  useEffect(() => {
    if (!sessionLoading && session && !session.authenticated) {
      navigate("/partner/login");
    }
  }, [session, sessionLoading, navigate]);

  if (sessionLoading || !session?.authenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1e3a5f]" />
      </div>
    );
  }

  const partner = session.partner!;

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    if (window.innerWidth < 768) setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-30 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 h-screen w-64 bg-[#1e3a5f] text-white z-40 flex flex-col transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center justify-between">
            <img src={LOGO_URL} alt="Logo" className="h-10 w-auto object-contain" />
            <button className="md:hidden text-white" onClick={() => setSidebarOpen(false)}>
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="mt-3">
            <p className="text-sm font-semibold truncate">{partner.businessName}</p>
            <p className="text-xs text-blue-200 truncate">{partner.email}</p>
            <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-medium bg-blue-500/30 rounded-full capitalize">
              {partner.partnerType}
            </span>
          </div>
        </div>

        <nav className="flex-1 py-3 overflow-y-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                activeTab === tab.id
                  ? "bg-white/15 text-white font-semibold"
                  : "text-blue-100 hover:bg-white/10"
              }`}
            >
              <tab.icon className="w-4 h-4 shrink-0" />
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button
            onClick={() => logout.mutate()}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-blue-200 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-white border-b border-gray-200 px-4 md:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="md:hidden" onClick={() => setSidebarOpen(true)}>
              <Menu className="w-5 h-5 text-gray-600" />
            </button>
            <div className="flex items-center gap-2">
              <Handshake className="w-5 h-5 text-[#1e3a5f]" />
              <h1 className="text-lg font-bold text-gray-900">Partner Portal</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden sm:block text-sm text-gray-500">{partner.contactPerson}</span>
            <Button
              size="sm"
              onClick={() => handleTabClick("book")}
              className="bg-[#1e3a5f] hover:bg-[#16304f] text-white"
            >
              <ShoppingCart className="w-4 h-4 mr-1" />
              <span className="hidden sm:inline">New Booking</span>
            </Button>
          </div>
        </header>

        <div className="p-4 md:p-6 max-w-6xl mx-auto">
          {activeTab === "overview" && <OverviewTab partner={partner} onNavigate={handleTabClick} />}
          {activeTab === "services" && <ServicesTab />}
          {activeTab === "book" && <BookingTab partner={partner} />}
          {activeTab === "bookings" && <BookingsTab />}
        </div>
      </main>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* OVERVIEW TAB                                                              */
/* ═══════════════════════════════════════════════════════════════════════════ */

function OverviewTab({ partner, onNavigate }: { partner: any; onNavigate: (t: string) => void }) {
  const { data: stats } = trpc.partner.stats.useQuery();
  const { data: bookings } = trpc.partner.bookings.useQuery();
  const recentBookings = bookings?.slice(0, 5) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          Welcome back, {partner.contactPerson?.split(" ")[0] || "Partner"}
        </h2>
        <p className="text-gray-500 mt-1">
          Your commission rate: <span className="font-semibold text-[#1e3a5f]">{partner.defaultCommissionPercent}%</span>
          {partner.canPayLater && (
            <span className="ml-2 px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded-full">Invoice Enabled</span>
          )}
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <ClipboardList className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Total Bookings</p>
                <p className="text-xl font-bold text-gray-900">{stats?.totalBookings ?? 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Total Revenue</p>
                <p className="text-xl font-bold text-gray-900">{formatPrice(stats?.totalRetailCents ?? 0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <TrendingUp className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Commission Earned</p>
                <p className="text-xl font-bold text-gray-900">{formatPrice(stats?.totalCommissionCents ?? 0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 rounded-lg">
                <CreditCard className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Net Paid</p>
                <p className="text-xl font-bold text-gray-900">{formatPrice(stats?.totalNetCents ?? 0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => onNavigate("book")}>
          <CardContent className="p-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#1e3a5f] rounded-lg">
                <ShoppingCart className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">Create New Booking</p>
                <p className="text-sm text-gray-500">Book a tour or transfer for your guest</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => onNavigate("services")}>
          <CardContent className="p-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-600 rounded-lg">
                <DollarSign className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">View Services & Rates</p>
                <p className="text-sm text-gray-500">See retail and your net partner prices</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </CardContent>
        </Card>
      </div>

      {/* Recent bookings */}
      {recentBookings.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Recent Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <table className="w-full text-sm min-w-[600px]">
                <thead>
                  <tr className="border-b text-left text-gray-500">
                    <th className="pb-2 pl-4 sm:pl-0 font-medium">Ref</th>
                    <th className="pb-2 font-medium">Date</th>
                    <th className="pb-2 font-medium">Customer</th>
                    <th className="pb-2 font-medium">Net Price</th>
                    <th className="pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBookings.map((b: any) => (
                    <tr key={b.id} className="border-b last:border-0">
                      <td className="py-2.5 pl-4 sm:pl-0 font-mono text-xs">{b.referenceCode}</td>
                      <td className="py-2.5">{b.serviceDate}</td>
                      <td className="py-2.5">{b.customerName}</td>
                      <td className="py-2.5 font-semibold">{formatPrice(b.netPriceNzdCents)}</td>
                      <td className="py-2.5">
                        <StatusBadge status={b.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {(bookings?.length ?? 0) > 5 && (
              <button
                onClick={() => onNavigate("bookings")}
                className="mt-3 text-sm text-[#1e3a5f] font-medium hover:underline"
              >
                View all bookings →
              </button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* SERVICES & RATES TAB                                                      */
/* ═══════════════════════════════════════════════════════════════════════════ */

function ServicesTab() {
  const { data: services, isLoading } = trpc.partner.services.useQuery();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-[#1e3a5f]" />
      </div>
    );
  }

  const tours = services?.filter((s: any) => s.product.type === "tour") ?? [];
  const transfers = services?.filter((s: any) => s.product.type === "transfer") ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Services & Rates</h2>
        <p className="text-gray-500 mt-1">
          Your commission rates are applied automatically. <span className="font-medium text-green-600">Green prices</span> are your net cost.
        </p>
      </div>

      {tours.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-3">Private Tours</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {tours.map((s: any) => (
              <ServiceCard key={s.product.id} service={s} />
            ))}
          </div>
        </div>
      )}

      {transfers.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-3">Private Transfers</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {transfers.map((s: any) => (
              <ServiceCard key={s.product.id} service={s} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ServiceCard({ service }: { service: any }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">{service.product.name}</CardTitle>
          <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-medium">
            {service.commissionPercent}% commission
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <table className="w-full text-sm min-w-[300px]">
            <thead>
              <tr className="border-b text-left text-gray-500">
                <th className="pb-2 pl-4 sm:pl-0 font-medium">Tier</th>
                <th className="pb-2 font-medium text-right">Retail</th>
                <th className="pb-2 font-medium text-right pr-4 sm:pr-0">Your Net Price</th>
              </tr>
            </thead>
            <tbody>
              {service.tiers.map((t: any) => (
                <tr key={t.id} className="border-b last:border-0">
                  <td className="py-2 pl-4 sm:pl-0 text-gray-700">{t.label}</td>
                  <td className="py-2 text-right text-gray-400 line-through">{t.retailPrice}</td>
                  <td className="py-2 text-right pr-4 sm:pr-0 font-bold text-green-600">{t.netPrice}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* BOOKING TAB                                                               */
/* ═══════════════════════════════════════════════════════════════════════════ */

function BookingTab({ partner }: { partner: any }) {
  const { data: services, isLoading: servicesLoading } = trpc.partner.services.useQuery();
  const utils = trpc.useUtils();

  const [step, setStep] = useState(1);
  const [selectedServiceIdx, setSelectedServiceIdx] = useState<number | null>(null);
  const [selectedTierId, setSelectedTierId] = useState<number | null>(null);
  const [form, setForm] = useState({
    serviceDate: "",
    pickupTime: "",
    pickupLocation: "",
    dropoffLocation: "",
    numberOfPassengers: "2",
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    specialRequests: "",
    paymentMethod: "online" as "online" | "invoice",
  });
  const [showConfirm, setShowConfirm] = useState(false);

  const createBooking = trpc.partner.createBooking.useMutation({
    onSuccess: (data) => {
      toast.success(`Booking ${data.booking.referenceCode} created!`);
      utils.partner.bookings.invalidate();
      utils.partner.stats.invalidate();
      if (data.booking.paymentMethod === "online") {
        // Redirect to Stripe checkout
        createCheckout.mutate({ bookingId: data.booking.id });
      } else {
        setShowConfirm(false);
        setStep(1);
        setSelectedServiceIdx(null);
        setSelectedTierId(null);
        setForm({
          serviceDate: "", pickupTime: "", pickupLocation: "", dropoffLocation: "",
          numberOfPassengers: "2", customerName: "", customerEmail: "", customerPhone: "",
          specialRequests: "", paymentMethod: "online",
        });
      }
    },
    onError: (err) => toast.error(err.message),
  });

  const createCheckout = trpc.partner.createCheckout.useMutation({
    onSuccess: (data) => {
      if (data.checkoutUrl) window.location.href = data.checkoutUrl;
    },
    onError: (err) => toast.error(err.message || "Failed to create checkout session"),
  });

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  if (servicesLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-[#1e3a5f]" />
      </div>
    );
  }

  const allServices = services ?? [];
  const selectedService = selectedServiceIdx !== null ? allServices[selectedServiceIdx] : null;
  const selectedTier = selectedService?.tiers.find((t: any) => t.id === selectedTierId);

  // Time slots
  const timeSlots: string[] = [];
  for (let h = 6; h <= 20; h++) {
    timeSlots.push(`${h.toString().padStart(2, "0")}:00`);
    if (h < 20) timeSlots.push(`${h.toString().padStart(2, "0")}:30`);
  }

  const handleSubmitBooking = () => {
    if (!selectedService || !selectedTier) return;
    const pickupMinutes = form.pickupTime
      ? parseInt(form.pickupTime.split(":")[0]) * 60 + parseInt(form.pickupTime.split(":")[1])
      : undefined;

    createBooking.mutate({
      productId: selectedService.product.id,
      pricingTierId: selectedTier.id,
      serviceDate: form.serviceDate,
      pickupTimeMinutes: pickupMinutes,
      pickupLocation: form.pickupLocation || undefined,
      dropoffLocation: form.dropoffLocation || undefined,
      numberOfPassengers: parseInt(form.numberOfPassengers) || 2,
      customerName: form.customerName,
      customerEmail: form.customerEmail || undefined,
      customerPhone: form.customerPhone || undefined,
      specialRequests: form.specialRequests || undefined,
      paymentMethod: form.paymentMethod,
    });
  };

  // Today's date for min
  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">New Booking</h2>
        <p className="text-gray-500 mt-1">Book a tour or transfer for your guest</p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 text-sm">
        {["Select Service", "Details", "Confirm"].map((label, i) => (
          <div key={i} className="flex items-center gap-2">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                step > i + 1
                  ? "bg-green-500 text-white"
                  : step === i + 1
                  ? "bg-[#1e3a5f] text-white"
                  : "bg-gray-200 text-gray-500"
              }`}
            >
              {step > i + 1 ? "✓" : i + 1}
            </div>
            <span className={`hidden sm:inline ${step === i + 1 ? "font-semibold text-gray-900" : "text-gray-400"}`}>
              {label}
            </span>
            {i < 2 && <div className="w-8 h-px bg-gray-300" />}
          </div>
        ))}
      </div>

      {/* Step 1: Select service */}
      {step === 1 && (
        <div className="space-y-4">
          {allServices.map((s: any, idx: number) => (
            <Card
              key={s.product.id}
              className={`cursor-pointer transition-all ${
                selectedServiceIdx === idx ? "ring-2 ring-[#1e3a5f] shadow-md" : "hover:shadow-md"
              }`}
              onClick={() => {
                setSelectedServiceIdx(idx);
                // Auto-select first tier
                if (s.tiers.length > 0) setSelectedTierId(s.tiers[0].id);
              }}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-900">{s.product.name}</h3>
                  <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full">
                    {s.product.type === "tour" ? "Tour" : "Transfer"}
                  </span>
                </div>
                {selectedServiceIdx === idx && (
                  <div className="mt-3 space-y-2">
                    <p className="text-sm text-gray-500 font-medium">Select pricing tier:</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {s.tiers.map((t: any) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={(e) => { e.stopPropagation(); setSelectedTierId(t.id); }}
                          className={`p-3 rounded-lg border-2 text-left transition-all ${
                            selectedTierId === t.id
                              ? "border-[#1e3a5f] bg-blue-50"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                        >
                          <p className="text-sm font-medium text-gray-900">{t.label}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-gray-400 line-through">{t.retailPrice}</span>
                            <span className="text-sm font-bold text-green-600">{t.netPrice}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}

          <Button
            onClick={() => setStep(2)}
            disabled={!selectedService || !selectedTier}
            className="w-full sm:w-auto bg-[#1e3a5f] hover:bg-[#16304f] text-white"
          >
            Continue to Details
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      )}

      {/* Step 2: Details */}
      {step === 2 && selectedService && selectedTier && (
        <div className="space-y-4">
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-4">
              <p className="font-semibold text-gray-900">{selectedService.product.name}</p>
              <p className="text-sm text-gray-600">{selectedTier.label}</p>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-sm text-gray-400 line-through">{selectedTier.retailPrice}</span>
                <span className="text-lg font-bold text-green-600">{selectedTier.netPrice}</span>
                <span className="text-xs text-blue-600">({selectedService.commissionPercent}% commission)</span>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-gray-700 font-medium flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Service Date <span className="text-red-500">*</span>
              </Label>
              <Input type="date" min={today} value={form.serviceDate} onChange={set("serviceDate")} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700 font-medium flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Pickup Time
              </Label>
              <select
                value={form.pickupTime}
                onChange={set("pickupTime")}
                className="w-full h-10 rounded-md border border-gray-300 bg-white px-3 text-sm"
              >
                <option value="">Select time</option>
                {timeSlots.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-gray-700 font-medium flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> Pickup Location
              </Label>
              <Input placeholder="Hotel name or address" value={form.pickupLocation} onChange={set("pickupLocation")} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700 font-medium flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> Drop-off Location
              </Label>
              <Input placeholder="Destination address" value={form.dropoffLocation} onChange={set("dropoffLocation")} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-gray-700 font-medium flex items-center gap-1">
              <Users className="w-3.5 h-3.5" /> Number of Passengers <span className="text-red-500">*</span>
            </Label>
            <Input
              type="number"
              min="1"
              max="50"
              value={form.numberOfPassengers}
              onChange={set("numberOfPassengers")}
              className="w-32"
            />
          </div>

          <div className="border-t pt-4">
            <h3 className="font-semibold text-gray-900 mb-3">Customer Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-gray-700 font-medium flex items-center gap-1">
                  <User className="w-3.5 h-3.5" /> Name <span className="text-red-500">*</span>
                </Label>
                <Input placeholder="Guest full name" value={form.customerName} onChange={set("customerName")} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-gray-700 font-medium flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" /> Email
                </Label>
                <Input type="email" placeholder="guest@email.com" value={form.customerEmail} onChange={set("customerEmail")} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-gray-700 font-medium flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" /> Phone
                </Label>
                <Input type="tel" placeholder="+64..." value={form.customerPhone} onChange={set("customerPhone")} />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-gray-700 font-medium">Special Requests</Label>
            <Textarea
              placeholder="Any special requirements, dietary needs, etc."
              value={form.specialRequests}
              onChange={set("specialRequests")}
              rows={3}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={() => setStep(1)}>
              ← Back
            </Button>
            <Button
              onClick={() => {
                if (!form.serviceDate) { toast.error("Please select a service date"); return; }
                if (!form.customerName.trim()) { toast.error("Please enter the customer name"); return; }
                setStep(3);
              }}
              className="bg-[#1e3a5f] hover:bg-[#16304f] text-white"
            >
              Review Booking
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Confirm */}
      {step === 3 && selectedService && selectedTier && (
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Booking Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-gray-500">Service</p>
                  <p className="font-semibold">{selectedService.product.name}</p>
                </div>
                <div>
                  <p className="text-gray-500">Tier</p>
                  <p className="font-semibold">{selectedTier.label}</p>
                </div>
                <div>
                  <p className="text-gray-500">Date</p>
                  <p className="font-semibold">{form.serviceDate}</p>
                </div>
                <div>
                  <p className="text-gray-500">Time</p>
                  <p className="font-semibold">{form.pickupTime || "Not specified"}</p>
                </div>
                <div>
                  <p className="text-gray-500">Passengers</p>
                  <p className="font-semibold">{form.numberOfPassengers}</p>
                </div>
                <div>
                  <p className="text-gray-500">Customer</p>
                  <p className="font-semibold">{form.customerName}</p>
                </div>
                {form.pickupLocation && (
                  <div>
                    <p className="text-gray-500">Pickup</p>
                    <p className="font-semibold">{form.pickupLocation}</p>
                  </div>
                )}
                {form.dropoffLocation && (
                  <div>
                    <p className="text-gray-500">Drop-off</p>
                    <p className="font-semibold">{form.dropoffLocation}</p>
                  </div>
                )}
              </div>

              <div className="border-t pt-3 mt-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Retail Price</span>
                  <span className="text-gray-400 line-through">{selectedTier.retailPrice}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Commission ({selectedService.commissionPercent}%)</span>
                  <span className="text-green-600">
                    -{formatPrice(selectedTier.retailPriceCents - selectedTier.netPriceCents)}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-lg mt-1">
                  <span>Your Net Price</span>
                  <span className="text-green-600">{selectedTier.netPrice}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment method */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Payment Method</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, paymentMethod: "online" }))}
                  className={`p-4 rounded-lg border-2 text-left transition-all ${
                    form.paymentMethod === "online"
                      ? "border-[#1e3a5f] bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <CreditCard className="w-4 h-4 text-[#1e3a5f]" />
                    <span className="font-semibold text-gray-900">Pay Now</span>
                  </div>
                  <p className="text-xs text-gray-500">Pay the net price via Stripe (credit/debit card)</p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!partner.canPayLater) {
                      toast.error("Invoice payments are not enabled for your account. Contact us to apply.");
                      return;
                    }
                    setForm((f) => ({ ...f, paymentMethod: "invoice" }));
                  }}
                  className={`p-4 rounded-lg border-2 text-left transition-all ${
                    form.paymentMethod === "invoice"
                      ? "border-[#1e3a5f] bg-blue-50"
                      : !partner.canPayLater
                      ? "border-gray-100 bg-gray-50 opacity-60"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <FileText className="w-4 h-4 text-[#1e3a5f]" />
                    <span className="font-semibold text-gray-900">Invoice / Pay Later</span>
                  </div>
                  <p className="text-xs text-gray-500">
                    {partner.canPayLater
                      ? "Booking confirmed immediately, pay on monthly invoice"
                      : "Not available — contact us to enable"}
                  </p>
                </button>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={() => setStep(2)}>
              ← Back
            </Button>
            <Button
              onClick={() => setShowConfirm(true)}
              className="bg-green-600 hover:bg-green-700 text-white"
              disabled={createBooking.isPending || createCheckout.isPending}
            >
              {createBooking.isPending || createCheckout.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing…
                </>
              ) : form.paymentMethod === "online" ? (
                <>
                  <CreditCard className="w-4 h-4 mr-1" />
                  Pay {selectedTier.netPrice} Now
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4 mr-1" />
                  Confirm Booking (Invoice)
                </>
              )}
            </Button>
          </div>

          {/* Confirmation dialog */}
          <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Confirm Booking</DialogTitle>
                <DialogDescription>
                  {form.paymentMethod === "online"
                    ? `You will be redirected to Stripe to pay ${selectedTier.netPrice} NZD.`
                    : `This booking will be confirmed immediately and added to your monthly invoice.`}
                </DialogDescription>
              </DialogHeader>
              <div className="flex gap-3 justify-end pt-2">
                <Button variant="outline" onClick={() => setShowConfirm(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmitBooking}
                  className="bg-green-600 hover:bg-green-700 text-white"
                  disabled={createBooking.isPending}
                >
                  {createBooking.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Confirm"
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* BOOKINGS TAB                                                              */
/* ═══════════════════════════════════════════════════════════════════════════ */

function BookingsTab() {
  const { data: bookings, isLoading } = trpc.partner.bookings.useQuery();
  const { data: services } = trpc.partner.services.useQuery();
  const [filter, setFilter] = useState("all");

  const productMap = useMemo(() => {
    const m = new Map<number, string>();
    services?.forEach((s: any) => m.set(s.product.id, s.product.name));
    return m;
  }, [services]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-[#1e3a5f]" />
      </div>
    );
  }

  const allBookings = bookings ?? [];
  const filtered = filter === "all" ? allBookings : allBookings.filter((b: any) => b.status === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">My Bookings</h2>
          <p className="text-gray-500 text-sm">{allBookings.length} total bookings</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {["all", "pending", "confirmed", "completed", "cancelled"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-xs rounded-full font-medium transition-colors ${
                filter === f
                  ? "bg-[#1e3a5f] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-gray-500">
            <ClipboardList className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>No bookings found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((b: any) => (
            <Card key={b.id}>
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs text-gray-500">{b.referenceCode}</span>
                      <StatusBadge status={b.status} />
                      <PaymentBadge status={b.paymentStatus} method={b.paymentMethod} />
                    </div>
                    <p className="font-semibold text-gray-900 mt-1">
                      {productMap.get(b.productId) || `Product #${b.productId}`}
                    </p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500 mt-1">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" /> {b.serviceDate}
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5" /> {b.customerName}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" /> {b.numberOfPassengers} pax
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs text-gray-400 line-through">{formatPrice(b.retailPriceNzdCents)}</p>
                    <p className="text-lg font-bold text-green-600">{formatPrice(b.netPriceNzdCents)}</p>
                    <p className="text-xs text-gray-400">{b.commissionPercent}% commission</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* SHARED COMPONENTS                                                         */
/* ═══════════════════════════════════════════════════════════════════════════ */

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    confirmed: "bg-green-100 text-green-700",
    completed: "bg-blue-100 text-blue-700",
    cancelled: "bg-red-100 text-red-700",
  };
  return (
    <span className={`px-2 py-0.5 text-xs rounded-full font-medium capitalize ${styles[status] ?? "bg-gray-100 text-gray-600"}`}>
      {status}
    </span>
  );
}

function PaymentBadge({ status, method }: { status: string; method: string }) {
  if (status === "paid") {
    return <span className="px-2 py-0.5 text-xs rounded-full font-medium bg-green-100 text-green-700">Paid</span>;
  }
  if (status === "invoiced") {
    return <span className="px-2 py-0.5 text-xs rounded-full font-medium bg-purple-100 text-purple-700">Invoiced</span>;
  }
  return <span className="px-2 py-0.5 text-xs rounded-full font-medium bg-orange-100 text-orange-700">Unpaid</span>;
}
