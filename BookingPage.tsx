import { useState, useMemo, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Calendar, Users, MapPin, Clock, CreditCard, Shield, ChevronLeft, ChevronRight, Check, Loader2, CheckCircle2, XCircle } from "lucide-react";

/** Format minutes from midnight to 12-hour label */
function minutesToLabel(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const ampm = h < 12 ? "AM" : "PM";
  const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${hour12}:${String(m).padStart(2, "0")} ${ampm}`;
}

export default function BookingPage() {
  const [, params] = useRoute("/booking/:slug");
  const slug = params?.slug || "";
  const [, navigate] = useLocation();

  const { data: products } = trpc.products.list.useQuery();

  const product = useMemo(() => {
    if (!products) return null;
    return products.find((p: any) => p.slug === slug) || null;
  }, [products, slug]);

  const { data: pricingTiers } = trpc.products.getPricing.useQuery(
    { productId: product?.id || 0 },
    { enabled: !!product }
  );

  const { data: blockedDates } = trpc.availability.getBlocked.useQuery(
    { productId: product?.id },
    { enabled: !!product }
  );

  const createBookingMutation = trpc.bookings.create.useMutation();

  // Form state
  const [step, setStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTierId, setSelectedTierId] = useState<number | null>(null);
  const [passengers, setPassengers] = useState(1);
  const [pickupTimeMinutes, setPickupTimeMinutes] = useState<number | null>(null);
  const [isReturn, setIsReturn] = useState(false);
  const [paymentType, setPaymentType] = useState<"full" | "deposit">("full");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [pickupLocation, setPickupLocation] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calendar state
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const blockedDateSet = useMemo(() => {
    if (!blockedDates) return new Set<string>();
    return new Set(blockedDates.map((d: any) => d.date));
  }, [blockedDates]);

  const selectedTier = useMemo(() => {
    if (!pricingTiers || !selectedTierId) return null;
    return pricingTiers.find((t: any) => t.id === selectedTierId) || null;
  }, [pricingTiers, selectedTierId]);

  const paymentAmount = useMemo(() => {
    if (!selectedTier) return 0;
    return paymentType === "deposit"
      ? Math.ceil(selectedTier.priceNzdCents * 0.3) / 100
      : selectedTier.priceNzdCents / 100;
  }, [selectedTier, paymentType]);

  const totalPrice = useMemo(() => {
    if (!selectedTier) return 0;
    return selectedTier.priceNzdCents / 100;
  }, [selectedTier]);

  // Auto-select tier based on passenger count
  useEffect(() => {
    if (!pricingTiers || pricingTiers.length === 0) return;
    const matching = pricingTiers.find(
      (t: any) => passengers >= t.minPassengers && passengers <= t.maxPassengers
    );
    if (matching) setSelectedTierId(matching.id);
  }, [passengers, pricingTiers]);

  // Reset pickup time when date changes
  useEffect(() => {
    setPickupTimeMinutes(null);
  }, [selectedDate]);

  // ── Availability: fetch time slots ──
  const timeSlotsQuery = trpc.availability.getTimeSlots.useQuery(
    {
      productId: product?.id || 0,
      dateStr: selectedDate || "2099-01-01",
      numberOfPassengers: passengers,
      isReturn,
    },
    {
      enabled: !!product && !!selectedDate && passengers > 0,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    }
  );

  // ── Check specific slot ──
  const slotCheckQuery = trpc.availability.checkSlot.useQuery(
    {
      productId: product?.id || 0,
      dateStr: selectedDate || "2099-01-01",
      pickupTimeMinutes: pickupTimeMinutes || 0,
      numberOfPassengers: passengers,
      isReturn,
    },
    {
      enabled: !!product && !!selectedDate && pickupTimeMinutes !== null && passengers > 0,
      staleTime: 15_000,
      refetchOnWindowFocus: false,
    }
  );

  const timeSlots = timeSlotsQuery.data || [];
  const isLoadingSlots = timeSlotsQuery.isLoading && !!product && !!selectedDate;

  // Calendar helpers
  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const days: Array<{ date: string; day: number; isPast: boolean; isBlocked: boolean; isToday: boolean }> = [];

    for (let i = 0; i < firstDay; i++) days.push({ date: "", day: 0, isPast: true, isBlocked: false, isToday: false });

    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(year, month, d);
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const isPast = dateObj < today;
      const isBlocked = blockedDateSet.has(dateStr);
      const isToday = dateObj.getTime() === today.getTime();
      days.push({ date: dateStr, day: d, isPast, isBlocked, isToday });
    }

    return days;
  }, [calendarMonth, blockedDateSet]);

  const handleSubmit = async () => {
    if (!product || !selectedTierId || !selectedDate || pickupTimeMinutes === null) return;

    // Final availability check
    if (slotCheckQuery.data && !slotCheckQuery.data.available) {
      toast.error("This time slot is no longer available. Please choose a different time.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await createBookingMutation.mutateAsync({
        productId: product.id,
        pricingTierId: selectedTierId,
        bookingDate: selectedDate,
        pickupTimeMinutes,
        numberOfPassengers: passengers,
        isReturn,
        pickupLocation: pickupLocation || undefined,
        specialRequests: specialRequests || undefined,
        customerName,
        customerEmail,
        customerPhone,
        paymentType,
        origin: window.location.origin,
      });

      if (result.checkoutUrl) {
        toast.success("Redirecting to payment...");
        window.location.href = result.checkoutUrl;
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to create booking");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container py-20 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-[#1e3a5f]" />
          <p className="text-gray-600">Loading booking details...</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="container max-w-5xl py-12">
        {/* Header */}
        <div className="mb-8">
          <button onClick={() => window.history.back()} className="text-[#1e3a5f] hover:underline mb-4 inline-flex items-center gap-1">
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
          <h1 className="text-3xl font-bold text-[#1e3a5f]">Book: {product.name}</h1>
          {product.route && <p className="text-gray-600 mt-1">{product.route}</p>}
        </div>

        {/* Progress Steps */}
        <div className="flex items-center gap-2 mb-8">
          {[
            { num: 1, label: "Date & Time" },
            { num: 2, label: "Your Details" },
            { num: 3, label: "Payment" },
          ].map((s) => (
            <div key={s.num} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                step >= s.num ? "bg-[#1e3a5f] text-white" : "bg-gray-200 text-gray-500"
              }`}>
                {step > s.num ? <Check className="w-4 h-4" /> : s.num}
              </div>
              <span className={`text-sm hidden sm:inline ${step >= s.num ? "text-[#1e3a5f] font-medium" : "text-gray-400"}`}>{s.label}</span>
              {s.num < 3 && <div className={`w-8 sm:w-16 h-0.5 ${step > s.num ? "bg-[#1e3a5f]" : "bg-gray-200"}`} />}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Date, Time & Group */}
            {step === 1 && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-[#1e3a5f]" /> Select Date
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between mb-4">
                      <button onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))} className="p-2 hover:bg-gray-100 rounded">
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <h3 className="font-semibold text-lg">
                        {calendarMonth.toLocaleString("default", { month: "long", year: "numeric" })}
                      </h3>
                      <button onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))} className="p-2 hover:bg-gray-100 rounded">
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-7 gap-1 text-center">
                      {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
                        <div key={d} className="text-xs font-medium text-gray-500 py-2">{d}</div>
                      ))}
                      {calendarDays.map((day, i) => (
                        <button
                          key={i}
                          disabled={!day.date || day.isPast || day.isBlocked}
                          onClick={() => day.date && setSelectedDate(day.date)}
                          className={`py-2 rounded text-sm transition-colors ${
                            !day.date ? "" :
                            day.isPast || day.isBlocked ? "text-gray-300 cursor-not-allowed line-through" :
                            selectedDate === day.date ? "bg-[#1e3a5f] text-white font-bold" :
                            day.isToday ? "bg-blue-50 text-[#1e3a5f] font-semibold hover:bg-[#1e3a5f] hover:text-white" :
                            "hover:bg-blue-50 text-gray-700"
                          }`}
                        >
                          {day.day || ""}
                        </button>
                      ))}
                    </div>
                    {selectedDate && (
                      <p className="mt-3 text-sm text-green-700 font-medium">
                        Selected: {new Date(selectedDate + "T00:00:00").toLocaleDateString("en-NZ", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                      </p>
                    )}
                  </CardContent>
                </Card>

                {/* Pickup Time Selection */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-[#1e3a5f]" /> Select Pickup Time
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {!selectedDate ? (
                      <p className="text-sm text-gray-400 italic">Please select a date first</p>
                    ) : isLoadingSlots ? (
                      <div className="flex items-center gap-2 text-sm text-gray-500 py-4">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Checking available times...
                      </div>
                    ) : timeSlots.length === 0 ? (
                      <div className="flex items-center gap-2 text-sm text-red-600 py-4">
                        <XCircle className="w-5 h-5" />
                        No available time slots for this date. Please try a different date.
                      </div>
                    ) : (
                      <>
                        <div className="space-y-2">
                          {timeSlots.map((slot: any) => {
                            const isSelected = pickupTimeMinutes === slot.timeMinutes;
                            const isFullyBooked = slot.availableResources === 0;
                            const vehicleList = (slot.availableResourceDetails || []).map((r: any) => {
                              const desc = r.vehicleDescription || r.name;
                              const plate = r.vehiclePlate ? ` · ${r.vehiclePlate}` : "";
                              return `${desc} (${r.capacity} seater${plate})`;
                            }).join(", ");
                            return (
                              <button
                                key={slot.timeMinutes}
                                disabled={isFullyBooked}
                                onClick={() => setPickupTimeMinutes(slot.timeMinutes)}
                                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-all border-2 ${
                                  isFullyBooked
                                    ? "border-gray-100 bg-gray-50 text-gray-300 cursor-not-allowed"
                                    : isSelected
                                    ? "border-[#1e3a5f] bg-[#1e3a5f] text-white shadow-md"
                                    : "border-gray-200 hover:border-[#1e3a5f] hover:bg-blue-50 text-gray-700"
                                }`}
                              >
                                <span className="font-semibold text-base">{slot.timeLabel}</span>
                                <span className={`text-xs ${
                                  isFullyBooked
                                    ? "text-gray-300"
                                    : isSelected
                                    ? "text-blue-200"
                                    : "text-gray-500"
                                }`}>
                                  {isFullyBooked
                                    ? "Fully booked"
                                    : vehicleList || `${slot.availableResources} vehicle${slot.availableResources !== 1 ? "s" : ""} available`
                                  }
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Availability confirmation */}
                        {pickupTimeMinutes !== null && slotCheckQuery.isLoading && (
                          <div className="mt-3 flex items-center gap-2 text-sm text-gray-500">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Verifying availability...
                          </div>
                        )}
                        {pickupTimeMinutes !== null && slotCheckQuery.data?.available && (
                          <div className="mt-3 flex items-center gap-2 text-sm text-green-600">
                            <CheckCircle2 className="w-4 h-4" />
                            Vehicle confirmed available at {minutesToLabel(pickupTimeMinutes)}
                          </div>
                        )}
                        {pickupTimeMinutes !== null && slotCheckQuery.data && !slotCheckQuery.data.available && (
                          <div className="mt-3 flex items-center gap-2 text-sm text-red-600">
                            <XCircle className="w-4 h-4" />
                            No vehicles available at this time — please choose another slot
                          </div>
                        )}
                      </>
                    )}

                    {/* Return trip toggle for transfers */}
                    {product.type === "transfer" && (
                      <div className="flex items-center gap-2 mt-4 pt-4 border-t">
                        <input
                          type="checkbox"
                          id="is-return-bp"
                          checked={isReturn}
                          onChange={(e) => { setIsReturn(e.target.checked); setPickupTimeMinutes(null); }}
                          className="w-4 h-4 rounded border-gray-300 text-[#1e3a5f] focus:ring-[#1e3a5f]"
                        />
                        <Label htmlFor="is-return-bp" className="text-sm cursor-pointer">Return trip (round trip)</Label>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-[#1e3a5f]" /> Group Size & Vehicle
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label>Number of Passengers</Label>
                      <Select value={passengers.toString()} onValueChange={(v) => setPassengers(parseInt(v))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {Array.from({ length: 12 }, (_, i) => i + 1).map(n => (
                            <SelectItem key={n} value={n.toString()}>{n} {n === 1 ? "passenger" : "passengers"}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {pricingTiers && pricingTiers.length > 0 && (
                      <div>
                        <Label className="mb-2 block">Vehicle Option (based on group size)</Label>
                        <div className="space-y-2">
                          {pricingTiers.map((tier: any) => (
                            <button
                              key={tier.id}
                              onClick={() => setSelectedTierId(tier.id)}
                              className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                                selectedTierId === tier.id
                                  ? "border-[#1e3a5f] bg-blue-50"
                                  : "border-gray-200 hover:border-gray-300"
                              }`}
                            >
                              <div className="flex justify-between items-center">
                                <div>
                                  <p className="font-semibold text-gray-900">{tier.label}</p>
                                  <p className="text-sm text-gray-500">{tier.minPassengers}–{tier.maxPassengers} passengers</p>
                                </div>
                                <p className="text-xl font-bold text-[#1e3a5f]">${(tier.priceNzdCents / 100).toLocaleString()} <span className="text-sm font-normal text-gray-500">NZD</span></p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <Button
                      onClick={() => setStep(2)}
                      disabled={!selectedDate || !selectedTierId || pickupTimeMinutes === null || (slotCheckQuery.data && !slotCheckQuery.data.available)}
                      className="w-full bg-[#1e3a5f] hover:bg-[#2a4f7f] text-white py-3"
                    >
                      Continue to Your Details
                    </Button>
                  </CardContent>
                </Card>
              </>
            )}

            {/* Step 2: Customer Details */}
            {step === 2 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-[#1e3a5f]" /> Your Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label>Full Name *</Label>
                      <Input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="John Smith" />
                    </div>
                    <div>
                      <Label>Email *</Label>
                      <Input type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} placeholder="john@example.com" />
                    </div>
                  </div>
                  <div>
                    <Label>Phone Number *</Label>
                    <Input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="+64 27 000 0000" />
                  </div>
                  <div>
                    <Label>Pickup Location</Label>
                    <Input value={pickupLocation} onChange={(e) => setPickupLocation(e.target.value)} placeholder="Hotel name or address in Queenstown area" />
                    <p className="text-xs text-gray-500 mt-1">Door-to-door pickup from Queenstown and surrounding areas</p>
                  </div>
                  <div>
                    <Label>Special Requests</Label>
                    <Textarea value={specialRequests} onChange={(e) => setSpecialRequests(e.target.value)} placeholder="Child seats, dietary requirements, accessibility needs..." rows={3} />
                  </div>

                  <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setStep(1)} className="flex-1">Back</Button>
                    <Button
                      onClick={() => setStep(3)}
                      disabled={!customerName || !customerEmail || !customerPhone}
                      className="flex-1 bg-[#1e3a5f] hover:bg-[#2a4f7f] text-white"
                    >
                      Continue to Payment
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step 3: Payment */}
            {step === 3 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-[#1e3a5f]" /> Payment Options
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <button
                      onClick={() => setPaymentType("full")}
                      className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                        paymentType === "full" ? "border-[#1e3a5f] bg-blue-50" : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold">Pay in Full</p>
                          <p className="text-sm text-gray-500">Complete payment now — nothing more to pay</p>
                        </div>
                        <p className="text-xl font-bold text-[#1e3a5f]">${totalPrice.toLocaleString()} NZD</p>
                      </div>
                    </button>

                    <button
                      onClick={() => setPaymentType("deposit")}
                      className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                        paymentType === "deposit" ? "border-[#1e3a5f] bg-blue-50" : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold">30% Deposit</p>
                          <p className="text-sm text-gray-500">Secure your booking — pay the balance on arrival</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-[#1e3a5f]">${Math.ceil(totalPrice * 0.3).toLocaleString()} NZD</p>
                          <p className="text-xs text-gray-500">Balance: ${Math.floor(totalPrice * 0.7).toLocaleString()} NZD on arrival</p>
                        </div>
                      </div>
                    </button>
                  </div>

                  {/* Cancellation Policy */}
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <h4 className="font-semibold text-amber-800 mb-2">Cancellation Policy</h4>
                    <ul className="text-sm text-amber-700 space-y-1">
                      <li>Full refund if cancelled 48+ hours before departure</li>
                      <li>50% refund if cancelled within 24–48 hours</li>
                      <li>No refund within 24 hours or no-show</li>
                    </ul>
                  </div>

                  <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setStep(2)} className="flex-1">Back</Button>
                    <Button
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                      className="flex-1 bg-[#1e3a5f] hover:bg-[#2a4f7f] text-white py-3"
                    >
                      {isSubmitting ? (
                        <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Processing...</>
                      ) : (
                        <>Pay ${paymentAmount.toLocaleString()} NZD — Confirm Booking</>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar Summary */}
          <div className="space-y-4">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="text-lg">Booking Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Service</span>
                  <span className="font-medium text-right max-w-[180px]">{product.name}</span>
                </div>
                {product.duration && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Duration</span>
                    <span>{product.duration}h</span>
                  </div>
                )}
                {selectedDate && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Date</span>
                    <span>{new Date(selectedDate + "T00:00:00").toLocaleDateString("en-NZ", { day: "numeric", month: "short", year: "numeric" })}</span>
                  </div>
                )}
                {pickupTimeMinutes !== null && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Pickup Time</span>
                    <span className="font-medium">{minutesToLabel(pickupTimeMinutes)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Passengers</span>
                  <span>{passengers}</span>
                </div>
                {isReturn && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Trip Type</span>
                    <span>Return</span>
                  </div>
                )}
                {selectedTier && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Vehicle</span>
                    <span>{selectedTier.label}</span>
                  </div>
                )}
                {pickupLocation && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Pickup</span>
                    <span className="text-right max-w-[180px]">{pickupLocation}</span>
                  </div>
                )}

                <hr />

                <div className="flex justify-between font-bold text-base">
                  <span>Total</span>
                  <span className="text-[#1e3a5f]">${totalPrice.toLocaleString()} NZD</span>
                </div>
                {paymentType === "deposit" && selectedTier && (
                  <>
                    <div className="flex justify-between text-green-700">
                      <span>Due now (30%)</span>
                      <span className="font-semibold">${Math.ceil(totalPrice * 0.3).toLocaleString()} NZD</span>
                    </div>
                    <div className="flex justify-between text-gray-500">
                      <span>Balance on arrival</span>
                      <span>${Math.floor(totalPrice * 0.7).toLocaleString()} NZD</span>
                    </div>
                  </>
                )}

                {/* Availability status in sidebar */}
                {pickupTimeMinutes !== null && slotCheckQuery.data?.available && (
                  <div className="flex items-center gap-1.5 text-xs text-green-600 pt-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Vehicle confirmed
                  </div>
                )}

                <div className="flex items-center gap-2 text-xs text-gray-500 pt-2">
                  <Shield className="w-4 h-4" />
                  <span>Secure payment via Stripe</span>
                </div>
                <p className="text-xs text-gray-500">Per vehicle pricing — not per person</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
