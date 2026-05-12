import { sendBookingConfirmationEmails, sendAdminNotificationEmail } from "./email";
import { notifyOwner } from "./notification";
import { updateBooking, getBookingByStripeSession, incrementCustomerBookingCount, getProductById } from "../db";
import { getResourceById } from "../availability-engine";

export async function handleCheckoutSessionCompleted(session: any) {
  const booking = await getBookingByStripeSession(session.id);
  if (!booking) {
    console.warn("[Webhook] No booking found for session:", session.id);
    return;
  }

  const paymentType = session.metadata?.payment_type || "full";

  // Update booking status
  await updateBooking(booking.id, {
    status: "confirmed",
    paymentStatus: "paid",
    stripePaymentIntentId: session.payment_intent as string,
    amountPaidNzdCents: session.amount_total || 0,
  });
  await incrementCustomerBookingCount(booking.customerId);

  // Fetch related data
  const product = await getProductById(booking.productId);
  // Use booking-level snapshot fields — never the shared customer record
  const custName = (booking as any).customerName as string | undefined;
  const custEmail = (booking as any).customerEmail as string | undefined;
  const custPhone = (booking as any).customerPhone as string | undefined;

  // Extract pickup time from pickupTimeMinutes field (preferred) or special requests fallback
  const pickupTime = booking.pickupTimeMinutes !== null && booking.pickupTimeMinutes !== undefined
    ? `${String(Math.floor(booking.pickupTimeMinutes / 60)).padStart(2, "0")}:${String(booking.pickupTimeMinutes % 60).padStart(2, "0")}`
    : (booking.specialRequests?.includes("Pickup time:")
        ? booking.specialRequests.split("Pickup time:")[1]?.split("\n")[0]?.trim() || "TBC"
        : "TBC");

  const amountPaid = (session.amount_total || 0) / 100;
  const totalPrice = booking.totalPriceNzdCents / 100;

  // Fetch assigned resource for driver/vehicle details
  const assignedResource = booking.resourceId ? await getResourceById(booking.resourceId) : null;

  // Send all confirmation emails (confirmation + receipt + pickup instructions + biz copy)
  await sendBookingConfirmationEmails({
    referenceCode: booking.referenceCode,
    customerName: custName || "Guest",
    customerEmail: custEmail || "",
    customerPhone: custPhone || undefined,
    productName: product?.name || "Tour/Transfer",
    bookingDate: booking.bookingDate,
    pickupTime,
    pickupLocation: booking.pickupLocation || "",
    numberOfPassengers: booking.numberOfPassengers,
    vehicleTier: "Standard",
    amountPaid,
    totalPrice,
    paymentType: paymentType as "full" | "deposit",
    stripePaymentIntentId: session.payment_intent as string,
    notes: booking.specialRequests || undefined,
    driverName: assignedResource?.driverName || undefined,
    vehicleDescription: assignedResource?.vehicleDescription || undefined,
    vehiclePlate: assignedResource?.vehiclePlate || undefined,
  });

  // Push Manus platform notification to the owner
  const bookingNotifTitle = `New Confirmed Booking: ${booking.referenceCode}`;
  const bookingNotifContent = `Ref: ${booking.referenceCode}\nService: ${product?.name || "Unknown"}\nCustomer: ${custName || "Unknown"} (${custEmail})\nDate: ${booking.bookingDate}\nPassengers: ${booking.numberOfPassengers}\nPayment: ${paymentType === "deposit" ? "30% deposit" : "Full payment"} — $${amountPaid.toFixed(2)} NZD\nPickup: ${booking.pickupLocation || "TBC"}`;
  await notifyOwner({ title: bookingNotifTitle, content: bookingNotifContent });
  // The sendBookingConfirmationEmails above already sends a copy to hello@guidednz.com
  // This is a belt-and-suspenders plain-text admin alert for quick visibility
  await sendAdminNotificationEmail({ title: bookingNotifTitle, content: bookingNotifContent }).catch((e) =>
    console.warn("[Email] Webhook admin notification email failed:", e)
  );
}
