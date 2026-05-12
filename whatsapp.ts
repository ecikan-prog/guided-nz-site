/**
 * WhatsApp messaging via Twilio WhatsApp Business API.
 * Uses Content Templates (contentSid) as required by WhatsApp production API.
 *
 * Template: guided_nz_booking_confirmation
 * SID: HX91866e9f70a4491a7fc02360c0722666
 * Status: submitted for WhatsApp approval (UTILITY category)
 *
 * Template variables:
 *   {{1}} = firstName
 *   {{2}} = referenceCode
 *   {{3}} = productName
 *   {{4}} = dateTime (e.g. "2 April 2026 at 10:00")
 *   {{5}} = numberOfPassengers
 *   {{6}} = pickupLocation
 *   {{7}} = totalPrice (e.g. "150.00")
 */
import twilio from "twilio";
import { ENV } from "./_core/env";

// Content Template SID for booking confirmation
// This template has been submitted to WhatsApp for approval (UTILITY category)
const BOOKING_CONFIRMATION_TEMPLATE_SID = "HX91866e9f70a4491a7fc02360c0722666";

function getClient() {
  if (!ENV.twilioAccountSid || !ENV.twilioAuthToken) {
    return null;
  }
  return twilio(ENV.twilioAccountSid, ENV.twilioAuthToken);
}

export interface WhatsAppBookingData {
  referenceCode: string;
  productName: string;
  bookingDate: string;
  pickupTime?: string | null;
  numberOfPassengers: number;
  pickupLocation?: string | null;
  totalPriceNzdCents: number;
  customerPhone: string;
  customerName: string;
}

/**
 * Format a customer phone number to WhatsApp format.
 * Strips spaces/dashes, ensures it starts with whatsapp:+
 */
function formatWhatsAppNumber(phone: string): string {
  // Remove spaces, dashes, parentheses
  let cleaned = phone.replace(/[\s\-\(\)]/g, "");
  // If starts with 0, assume NZ and replace with +64
  if (cleaned.startsWith("0")) {
    cleaned = "+64" + cleaned.slice(1);
  }
  // If doesn't start with +, add it
  if (!cleaned.startsWith("+")) {
    cleaned = "+" + cleaned;
  }
  return `whatsapp:${cleaned}`;
}

/**
 * Extract the first name from a full name string (first word only).
 * e.g. "John Smith" → "John", "Mary-Jane Watson" → "Mary-Jane"
 */
function extractFirstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || fullName.trim();
}

/**
 * Format a date string (YYYY-MM-DD or ISO) into a human-readable format.
 * e.g. "2026-04-02" → "2 April 2026"
 */
function formatDateNice(dateStr: string): string {
  // Parse the date — treat YYYY-MM-DD as local date to avoid UTC offset issues
  const parts = dateStr.substring(0, 10).split("-");
  if (parts.length === 3) {
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // 0-indexed
    const day = parseInt(parts[2], 10);
    const d = new Date(year, month, day);
    return d.toLocaleDateString("en-NZ", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }
  // Fallback: just return as-is
  return dateStr;
}

/**
 * Send a WhatsApp booking confirmation to the customer.
 * Uses Twilio Content Template API (contentSid) as required by WhatsApp Business API.
 * Returns { success, error? } — never throws.
 */
export async function sendWhatsAppConfirmation(
  data: WhatsAppBookingData
): Promise<{ success: boolean; error?: string }> {
  const client = getClient();
  if (!client) {
    console.warn("[WhatsApp] Twilio not configured — skipping WhatsApp send");
    return { success: false, error: "Twilio not configured" };
  }

  const toNumber = formatWhatsAppNumber(data.customerPhone);
  const firstName = extractFirstName(data.customerName);
  const formattedDate = formatDateNice(data.bookingDate);
  const totalPrice = (data.totalPriceNzdCents / 100).toLocaleString("en-NZ", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const dateTime = data.pickupTime
    ? `${formattedDate} at ${data.pickupTime}`
    : formattedDate;

  const pickupLocation = data.pickupLocation || "To be confirmed";

  // Content Template variables mapped to {{1}}–{{7}} placeholders
  const contentVariables: Record<string, string> = {
    "1": firstName,
    "2": data.referenceCode,
    "3": data.productName,
    "4": dateTime,
    "5": String(data.numberOfPassengers),
    "6": pickupLocation,
    "7": totalPrice,
  };

  try {
    const result = await client.messages.create({
      from: ENV.twilioWhatsappFrom,
      to: toNumber,
      contentSid: BOOKING_CONFIRMATION_TEMPLATE_SID,
      contentVariables: JSON.stringify(contentVariables),
    });
    console.log(
      `[WhatsApp] Sent confirmation to ${toNumber}, SID: ${result.sid}, Status: ${result.status}`
    );
    return { success: true };
  } catch (err: any) {
    console.error(`[WhatsApp] Failed to send to ${toNumber}:`, err?.message);
    return { success: false, error: err?.message ?? "Unknown error" };
  }
}

/**
 * Validate that Twilio credentials are configured.
 * Used in tests to verify secrets are set.
 */
export function isTwilioConfigured(): boolean {
  return !!(ENV.twilioAccountSid && ENV.twilioAuthToken);
}
