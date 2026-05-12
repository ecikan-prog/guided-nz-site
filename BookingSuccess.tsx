import { useEffect, useState } from "react";
import { useSearch } from "wouter";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Clock, Loader2 } from "lucide-react";
import { Link } from "wouter";

export default function BookingSuccess() {
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const ref = params.get("ref");
  const sessionId = params.get("session_id");

  const { data: booking, isLoading } = trpc.bookings.getByReference.useQuery(
    { referenceCode: ref || "" },
    { enabled: !!ref, refetchInterval: 3000 }
  );

  const { data: verification } = trpc.bookings.verifyPayment.useQuery(
    { sessionId: sessionId || "" },
    { enabled: !!sessionId && !ref }
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container py-20 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-[#1e3a5f]" />
          <p className="text-gray-600">Verifying your payment...</p>
        </div>
        <Footer />
      </div>
    );
  }

  const isConfirmed = booking?.status === "confirmed" || booking?.paymentStatus === "paid";

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container max-w-2xl py-16">
        <Card>
          <CardContent className="pt-8 text-center space-y-6">
            {isConfirmed ? (
              <>
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
                <h1 className="text-3xl font-bold text-[#1e3a5f]">Booking Confirmed</h1>
                <p className="text-gray-600">
                  Thank you for your booking. A confirmation has been sent to <strong>{booking?.customer?.email}</strong>.
                </p>
              </>
            ) : (
              <>
                <Clock className="w-16 h-16 text-amber-500 mx-auto" />
                <h1 className="text-3xl font-bold text-[#1e3a5f]">Payment Processing</h1>
                <p className="text-gray-600">
                  Your payment is being processed. You will receive a confirmation email shortly.
                </p>
              </>
            )}

            {booking && (
              <div className="bg-gray-50 rounded-lg p-6 text-left space-y-3">
                <h3 className="font-semibold text-lg text-[#1e3a5f]">Booking Details</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <span className="text-gray-600">Reference</span>
                  <span className="font-mono font-bold">{booking.referenceCode}</span>
                  <span className="text-gray-600">Service</span>
                  <span>{booking.product?.name}</span>
                  <span className="text-gray-600">Date</span>
                  <span>{new Date(booking.bookingDate + "T00:00:00").toLocaleDateString("en-NZ", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span>
                  <span className="text-gray-600">Passengers</span>
                  <span>{booking.numberOfPassengers}</span>
                  <span className="text-gray-600">Total Price</span>
                  <span className="font-bold">${(booking.totalPriceNzdCents / 100).toLocaleString()} NZD</span>
                  <span className="text-gray-600">Amount Paid</span>
                  <span className="text-green-700 font-bold">${(booking.amountPaidNzdCents / 100).toLocaleString()} NZD</span>
                  {booking.paymentType === "deposit" && (
                    <>
                      <span className="text-gray-600">Balance Due</span>
                      <span className="text-amber-700">${((booking.totalPriceNzdCents - booking.amountPaidNzdCents) / 100).toLocaleString()} NZD on arrival</span>
                    </>
                  )}
                  {booking.pickupLocation && (
                    <>
                      <span className="text-gray-600">Pickup</span>
                      <span>{booking.pickupLocation}</span>
                    </>
                  )}
                </div>

                {/* Driver & Vehicle details */}
                {(booking as any).assignedResource && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <h4 className="font-semibold text-sm text-[#1e3a5f] uppercase tracking-wide mb-2">Your Driver &amp; Vehicle</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {(booking as any).assignedResource.driverName && (
                        <>
                          <span className="text-gray-600">Driver</span>
                          <span className="font-medium">{(booking as any).assignedResource.driverName}</span>
                        </>
                      )}
                      {(booking as any).assignedResource.vehicleDescription && (
                        <>
                          <span className="text-gray-600">Vehicle</span>
                          <span className="font-medium">{(booking as any).assignedResource.vehicleDescription}</span>
                        </>
                      )}
                      {(booking as any).assignedResource.vehiclePlate && (
                        <>
                          <span className="text-gray-600">Registration</span>
                          <span className="font-mono font-bold text-[#1e3a5f]">{(booking as any).assignedResource.vehiclePlate}</span>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-3 justify-center pt-4">
              <Link href="/">
                <Button variant="outline">Back to Home</Button>
              </Link>
              <Link href="/guided-tours">
                <Button className="bg-[#1e3a5f] hover:bg-[#2a4f7f] text-white">Browse More Tours</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
}
