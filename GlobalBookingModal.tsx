import { useState, useEffect, useMemo } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useBooking } from "@/contexts/BookingContext";
import { ArrowLeft, Loader2, Shield, CreditCard, Clock, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";

type Step = "details" | "payment" | "processing";

/** Convert "HH:MM" string to minutes from midnight */
function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/** Convert minutes from midnight to "HH:MM" string */
function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Format minutes to 12-hour label */
function minutesToLabel(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const ampm = h < 12 ? "AM" : "PM";
  const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${hour12}:${String(m).padStart(2, "0")} ${ampm}`;
}

export default function GlobalBookingModal() {
  const { isOpen, selectedProduct, closeBooking } = useBooking();
  const { data: products } = trpc.products.list.useQuery();
  const createBooking = trpc.bookings.create.useMutation();

  const [step, setStep] = useState<Step>("details");
  const [productId, setProductId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [pickupTimeMinutes, setPickupTimeMinutes] = useState<number | null>(null);
  const [passengers, setPassengers] = useState("2");
  const [pickupLocation, setPickupLocation] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [isReturn, setIsReturn] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStep("details");
      setProductId(selectedProduct ? String(selectedProduct.productId) : "");
    } else {
      setProductId(""); setCustomerName(""); setCustomerEmail("");
      setCustomerPhone(""); setBookingDate(""); setPickupTimeMinutes(null);
      setPassengers("2"); setPickupLocation(""); setSpecialRequests("");
      setIsReturn(false);
      setStep("details");
    }
  }, [isOpen, selectedProduct]);

  const selProdId = productId ? Number(productId) : undefined;
  const { data: pricingTiers } = trpc.products.getPricing.useQuery(
    { productId: selProdId! }, { enabled: !!selProdId }
  );

  const paxCount = Number(passengers) || 1;
  const matchedTier = useMemo(() => {
    if (!pricingTiers?.length) return null;
    for (const t of pricingTiers) {
      if (paxCount >= t.minPassengers && paxCount <= t.maxPassengers) return t;
    }
    return pricingTiers[pricingTiers.length - 1];
  }, [pricingTiers, paxCount]);

  // ── Real-time availability: fetch time slots when product + date + passengers are set ──
  const [timeSlotsInput] = useState(() => ({ enabled: false }));
  const timeSlotsQuery = trpc.availability.getTimeSlots.useQuery(
    {
      productId: selProdId || 0,
      dateStr: bookingDate || "2099-01-01",
      numberOfPassengers: paxCount,
      isReturn,
    },
    {
      enabled: !!selProdId && !!bookingDate && paxCount > 0,
      staleTime: 30_000, // cache for 30s
      refetchOnWindowFocus: false,
    }
  );

  // ── Check specific slot availability when time is selected ──
  const slotCheckQuery = trpc.availability.checkSlot.useQuery(
    {
      productId: selProdId || 0,
      dateStr: bookingDate || "2099-01-01",
      pickupTimeMinutes: pickupTimeMinutes || 0,
      numberOfPassengers: paxCount,
      isReturn,
    },
    {
      enabled: !!selProdId && !!bookingDate && pickupTimeMinutes !== null && paxCount > 0,
      staleTime: 15_000,
      refetchOnWindowFocus: false,
    }
  );

  const timeSlots = timeSlotsQuery.data || [];
  const isLoadingSlots = timeSlotsQuery.isLoading && !!selProdId && !!bookingDate;

  const selProduct = products?.find((p: any) => p.id === selProdId);
  const totalNzd = matchedTier ? matchedTier.priceNzdCents / 100 : 0;
  const depositNzd = Math.ceil(totalNzd * 0.3);
  const minDate = new Date().toISOString().split("T")[0];

  const tourProducts = products?.filter((p: any) => p.type === "tour") || [];
  const transferProducts = products?.filter((p: any) => p.type === "transfer") || [];

  // Reset pickup time when date or product changes
  useEffect(() => {
    setPickupTimeMinutes(null);
  }, [bookingDate, productId]);

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId) { toast.error("Please select a tour or transfer."); return; }
    if (!customerName.trim()) { toast.error("Please enter your full name."); return; }
    if (!customerEmail.trim()) { toast.error("Please enter your email address."); return; }
    if (!customerPhone.trim()) { toast.error("Please enter your phone number."); return; }
    if (!bookingDate) { toast.error("Please select a date."); return; }
    if (pickupTimeMinutes === null) { toast.error("Please select a pickup time."); return; }
    if (!matchedTier) { toast.error("No pricing available for this selection. Please adjust passenger count."); return; }

    // Check availability before advancing
    if (slotCheckQuery.data && !slotCheckQuery.data.available) {
      toast.error("This time slot is no longer available. Please choose a different time.");
      return;
    }

    setStep("payment");
  };

  const handlePay = async (paymentType: "full" | "deposit") => {
    if (!matchedTier || !selProdId || pickupTimeMinutes === null) return;
    setStep("processing");
    try {
      const res = await createBooking.mutateAsync({
        productId: selProdId,
        pricingTierId: matchedTier.id,
        bookingDate,
        pickupTimeMinutes,
        numberOfPassengers: paxCount,
        isReturn,
        pickupLocation: pickupLocation || undefined,
        specialRequests: specialRequests || undefined,
        customerName,
        customerEmail,
        customerPhone,
        paymentType,
        origin: window.location.origin,
      });
      if (res.checkoutUrl) {
        toast.success("Redirecting to secure payment...");
        closeBooking();
        window.location.href = res.checkoutUrl;
      } else { toast.error("Could not create checkout. Please try again."); setStep("payment"); }
    } catch (err: any) { toast.error(err.message || "Something went wrong."); setStep("payment"); }
  };

  const pickupTimeLabel = pickupTimeMinutes !== null ? minutesToLabel(pickupTimeMinutes) : "";

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeBooking()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">

        {/* STEP 1: Details */}
        {step === "details" && (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl">Book Your Private Experience</DialogTitle>
              <DialogDescription>Select your tour or transfer, fill in your details, then continue to payment.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleContinue} className="space-y-4 mt-2">
              {/* Tour/Transfer selector */}
              <div>
                <Label htmlFor="product-select">Tour or Transfer *</Label>
                <select
                  id="product-select"
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="mt-1 w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-ring"
                  required
                >
                  <option value="">Select a tour or transfer...</option>
                  {tourProducts.length > 0 && (
                    <optgroup label="Private Tours">
                      {tourProducts.map((p: any) => (
                        <option key={p.id} value={String(p.id)}>{p.name}</option>
                      ))}
                    </optgroup>
                  )}
                  {transferProducts.length > 0 && (
                    <optgroup label="Private Transfers">
                      {transferProducts.map((p: any) => (
                        <option key={p.id} value={String(p.id)}>{p.name}</option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </div>

              <div>
                <Label>Full Name *</Label>
                <Input className="mt-1" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Your full name" required />
              </div>
              <div>
                <Label>Email Address *</Label>
                <Input type="email" className="mt-1" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} placeholder="your@email.com" required />
              </div>
              <div>
                <Label>Phone Number *</Label>
                <Input type="tel" className="mt-1" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="+64 or international" required />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Date *</Label>
                  <Input type="date" className="mt-1" min={minDate} value={bookingDate} onChange={(e) => setBookingDate(e.target.value)} required />
                </div>
                <div>
                  <Label>Passengers</Label>
                  <Input type="number" min="1" max="12" className="mt-1" value={passengers} onChange={(e) => setPassengers(e.target.value)} />
                </div>
              </div>

              {/* Return trip toggle for transfers */}
              {selProduct && selProduct.type === "transfer" && (
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="is-return"
                    checked={isReturn}
                    onChange={(e) => setIsReturn(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 text-[#1e3a5f] focus:ring-[#1e3a5f]"
                  />
                  <Label htmlFor="is-return" className="text-sm cursor-pointer">Return trip (round trip)</Label>
                </div>
              )}

              {/* Pickup Time — availability-aware */}
              <div>
                <Label htmlFor="pickup-time" className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-gray-500" />
                  Pickup Time *
                </Label>

                {!selProdId || !bookingDate ? (
                  <p className="mt-1 text-xs text-gray-400 italic">Select a tour/transfer and date to see available times</p>
                ) : isLoadingSlots ? (
                  <div className="mt-1 flex items-center gap-2 text-sm text-gray-500">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Checking availability...
                  </div>
                ) : timeSlots.length === 0 ? (
                  <div className="mt-1 flex items-center gap-2 text-sm text-red-600">
                    <XCircle className="w-4 h-4" />
                    No time slots available for this date. Please try a different date.
                  </div>
                ) : (
                  <>
                    <select
                      id="pickup-time"
                      value={pickupTimeMinutes !== null ? String(pickupTimeMinutes) : ""}
                      onChange={(e) => setPickupTimeMinutes(e.target.value ? Number(e.target.value) : null)}
                      className="mt-1 w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-ring"
                      required
                    >
                      <option value="">Select pickup time...</option>
                      {timeSlots.map((slot: any) => {
                        const isFullyBooked = slot.availableResources === 0;
                        const vehicleList = !isFullyBooked && (slot.availableResourceDetails || []).length > 0
                          ? (slot.availableResourceDetails as any[]).map((r: any) => {
                              const desc = r.vehicleDescription || r.name;
                              const plate = r.vehiclePlate ? ` · ${r.vehiclePlate}` : "";
                              return `${desc} (${r.capacity} seater${plate})`;
                            }).join(", ")
                          : null;
                        const suffix = isFullyBooked
                          ? "— Fully booked"
                          : vehicleList
                          ? `— ${vehicleList}`
                          : `— ${slot.availableResources} vehicle${slot.availableResources > 1 ? "s" : ""} available`;
                        return (
                          <option
                            key={slot.timeMinutes}
                            value={String(slot.timeMinutes)}
                            disabled={isFullyBooked}
                          >
                            {slot.timeLabel} {suffix}
                          </option>
                        );
                      })}
                    </select>

                    {/* Availability status indicator */}
                    {pickupTimeMinutes !== null && slotCheckQuery.isLoading && (
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-gray-500">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Verifying availability...
                      </div>
                    )}
                    {pickupTimeMinutes !== null && slotCheckQuery.data?.available && (
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-green-600">
                        <CheckCircle2 className="w-3 h-3" />
                        Vehicle available for this time
                      </div>
                    )}
                    {pickupTimeMinutes !== null && slotCheckQuery.data && !slotCheckQuery.data.available && (
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600">
                        <XCircle className="w-3 h-3" />
                        No vehicles available at this time — please choose another
                      </div>
                    )}
                  </>
                )}
              </div>

              {matchedTier && selProduct && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-700">{matchedTier.label} ({matchedTier.minPassengers}-{matchedTier.maxPassengers} pax)</span>
                    <span className="font-bold text-[#1e3a5f] text-lg">NZD ${totalNzd.toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Per vehicle — private, door-to-door</p>
                </div>
              )}

              <div>
                <Label>Pickup Location</Label>
                <Input className="mt-1" value={pickupLocation} onChange={(e) => setPickupLocation(e.target.value)} placeholder="Hotel name or address in Queenstown area" />
              </div>
              <div>
                <Label>Special Requests</Label>
                <Textarea className="mt-1" rows={2} value={specialRequests} onChange={(e) => setSpecialRequests(e.target.value)} placeholder="Child seats, dietary needs, accessibility..." />
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  type="submit"
                  className="flex-1 bg-[#1e3a5f] hover:bg-[#16304f] text-white font-semibold"
                  disabled={pickupTimeMinutes !== null && slotCheckQuery.data && !slotCheckQuery.data.available}
                >
                  <CreditCard className="w-4 h-4 mr-2" />Continue to Payment
                </Button>
                <Button type="button" variant="outline" onClick={closeBooking}>Cancel</Button>
              </div>
            </form>
          </>
        )}

        {/* STEP 2: Payment Summary */}
        {step === "payment" && matchedTier && selProduct && (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl">Order Summary & Payment</DialogTitle>
              <DialogDescription>Review your booking and choose a payment option.</DialogDescription>
            </DialogHeader>
            <div className="space-y-5 mt-2">
              <div className="bg-gray-50 rounded-lg p-4 space-y-3 border">
                <h3 className="font-semibold text-gray-900">{selProduct.name}</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <span className="text-gray-500">Date</span>
                  <span className="font-medium text-right">{new Date(bookingDate + "T00:00:00").toLocaleDateString("en-NZ", { weekday: "short", day: "numeric", month: "long", year: "numeric" })}</span>
                  <span className="text-gray-500">Pickup Time</span>
                  <span className="font-medium text-right">{pickupTimeLabel}</span>
                  <span className="text-gray-500">Passengers</span>
                  <span className="font-medium text-right">{paxCount}</span>
                  <span className="text-gray-500">Vehicle</span>
                  <span className="font-medium text-right">{matchedTier.label} ({matchedTier.minPassengers}-{matchedTier.maxPassengers} pax)</span>
                  {isReturn && (
                    <>
                      <span className="text-gray-500">Trip Type</span>
                      <span className="font-medium text-right">Return (round trip)</span>
                    </>
                  )}
                  {pickupLocation && (<><span className="text-gray-500">Pickup</span><span className="font-medium text-right">{pickupLocation}</span></>)}
                  <span className="text-gray-500">Customer</span>
                  <span className="font-medium text-right">{customerName}</span>
                  <span className="text-gray-500">Email</span>
                  <span className="font-medium text-right text-xs">{customerEmail}</span>
                </div>
                <div className="border-t pt-3 flex justify-between items-center">
                  <span className="font-semibold text-gray-900">Total Price</span>
                  <span className="text-2xl font-bold text-[#1e3a5f]">NZD ${totalNzd.toLocaleString()}</span>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-gray-900 text-sm uppercase tracking-wide">Choose Payment Option</h4>
                <button onClick={() => handlePay("full")} className="w-full text-left p-4 rounded-lg border-2 border-[#1e3a5f] bg-[#1e3a5f]/5 hover:bg-[#1e3a5f]/10 transition-colors">
                  <div className="flex justify-between items-center">
                    <div><div className="font-semibold text-[#1e3a5f]">Pay in Full</div><div className="text-sm text-gray-600 mt-0.5">Complete payment now</div></div>
                    <div className="text-xl font-bold text-[#1e3a5f]">NZD ${totalNzd.toLocaleString()}</div>
                  </div>
                </button>
                <button onClick={() => handlePay("deposit")} className="w-full text-left p-4 rounded-lg border-2 border-amber-500 bg-amber-50 hover:bg-amber-100 transition-colors">
                  <div className="flex justify-between items-center">
                    <div><div className="font-semibold text-amber-800">Pay 30% Deposit</div><div className="text-sm text-gray-600 mt-0.5">Remaining NZD ${(totalNzd - depositNzd).toLocaleString()} due on arrival</div></div>
                    <div className="text-xl font-bold text-amber-700">NZD ${depositNzd.toLocaleString()}</div>
                  </div>
                </button>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <div className="flex items-start gap-2">
                  <Shield className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div className="text-xs text-amber-900 space-y-1">
                    <p className="font-semibold">Cancellation Policy</p>
                    <ul className="space-y-0.5 list-disc list-inside">
                      <li>Full refund if cancelled 48+ hours before departure</li>
                      <li>50% refund if cancelled within 24-48 hours</li>
                      <li>No refund within 24 hours or no-show</li>
                    </ul>
                  </div>
                </div>
              </div>

              <Button variant="outline" className="w-full" onClick={() => setStep("details")}>
                <ArrowLeft className="w-4 h-4 mr-2" />Back to Details
              </Button>
            </div>
          </>
        )}

        {/* STEP 3: Processing */}
        {step === "processing" && (
          <div className="py-12 text-center space-y-4">
            <Loader2 className="w-12 h-12 animate-spin text-[#1e3a5f] mx-auto" />
            <h3 className="text-lg font-semibold text-gray-900">Creating your booking...</h3>
            <p className="text-sm text-gray-500">You will be redirected to secure payment shortly.</p>
          </div>
        )}

      </DialogContent>
    </Dialog>
  );
}
