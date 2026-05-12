/**
 * iCal feed generator for Guided NZ Bookings.
 *
 * Produces a valid VCALENDAR/VEVENT feed compatible with Google Calendar,
 * Apple Calendar, and Outlook. Includes both direct bookings and partner
 * bookings, each mapped to a VEVENT with full booking details.
 */

import { getAllBookings, getAllPartnerBookings, getAllProducts } from "./db";

// ── iCal text helpers ────────────────────────────────────────────────────────

/** Fold long lines per RFC 5545 §3.1 (max 75 octets per line). */
function fold(line: string): string {
  const bytes = Buffer.from(line, "utf8");
  if (bytes.length <= 75) return line;
  const parts: string[] = [];
  let offset = 0;
  // First line: 75 bytes
  parts.push(bytes.slice(0, 75).toString("utf8"));
  offset = 75;
  // Continuation lines: 74 bytes each (1 byte for leading space)
  while (offset < bytes.length) {
    parts.push(" " + bytes.slice(offset, offset + 74).toString("utf8"));
    offset += 74;
  }
  return parts.join("\r\n");
}

/** Escape special characters in iCal text values. */
function escapeText(s: string): string {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "");
}

/** Format a Date as iCal UTC timestamp: YYYYMMDDTHHMMSSZ */
function toIcalUtc(d: Date): string {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

/**
 * Convert a booking date string (YYYY-MM-DD) and optional pickup time
 * (minutes from midnight NZ time) into a UTC Date.
 *
 * NZ Standard Time is UTC+12; NZ Daylight Time is UTC+13.
 * We use a conservative UTC+12 offset for simplicity since we don't have
 * the exact DST boundary per booking.
 */
function bookingDateToUtc(dateStr: string, pickupMinutes: number | null | undefined): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  const minutesFromMidnight = pickupMinutes ?? 9 * 60; // default 09:00 NZT
  const hours = Math.floor(minutesFromMidnight / 60);
  const mins = minutesFromMidnight % 60;
  // NZT = UTC+12 (conservative, ignores DST)
  const utcHours = hours - 12;
  const d = new Date(Date.UTC(year, month - 1, day, utcHours, mins, 0));
  return d;
}

/** Map booking status to iCal STATUS value. */
function toIcalStatus(status: string): string {
  switch (status) {
    case "confirmed":
    case "completed":
      return "CONFIRMED";
    case "cancelled":
    case "refunded":
      return "CANCELLED";
    default:
      return "TENTATIVE";
  }
}

// ── Main generator ───────────────────────────────────────────────────────────

export async function generateIcalFeed(): Promise<string> {
  const [allBookings, allPartnerBookings, allProducts] = await Promise.all([
    getAllBookings(),
    getAllPartnerBookings(),
    getAllProducts(),
  ]);

  // Build product name lookup map
  const productMap = new Map<number, string>();
  for (const p of allProducts) {
    productMap.set(p.id, p.name);
  }

  const now = new Date();
  const dtstamp = toIcalUtc(now);

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GuidedNZ//GuidedNZ Bookings//EN",
    "X-WR-CALNAME:Guided NZ Bookings",
    "X-WR-TIMEZONE:Pacific/Auckland",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];

  // ── Direct bookings ──────────────────────────────────────────────────────
  for (const b of allBookings) {
    const productName = productMap.get(b.productId) ?? "Tour/Transfer";
    const custName = (b as any).customerName as string | undefined;
    const custEmail = (b as any).customerEmail as string | undefined;
    const custPhone = (b as any).customerPhone as string | undefined;

    const summary = `${productName} - ${custName ?? "Guest"}`;
    const dtstart = bookingDateToUtc(b.bookingDate, b.pickupTimeMinutes);
    // Estimate duration: 3 hours for tours, 2 hours for transfers
    const dtend = new Date(dtstart.getTime() + 3 * 60 * 60 * 1000);

    const descParts = [
      `Ref: ${b.referenceCode}`,
      `Status: ${b.status}`,
      `Passengers: ${b.numberOfPassengers}`,
      custEmail ? `Email: ${custEmail}` : null,
      custPhone ? `Phone: ${custPhone}` : null,
      b.dropoffLocation ? `Drop-off: ${b.dropoffLocation}` : null,
      b.specialRequests ? `Notes: ${b.specialRequests}` : null,
      `Amount: NZD $${((b.amountPaidNzdCents ?? 0) / 100).toFixed(2)} paid / NZD $${(b.totalPriceNzdCents / 100).toFixed(2)} total`,
    ]
      .filter(Boolean)
      .join("\\n");

    lines.push("BEGIN:VEVENT");
    lines.push(fold(`UID:${b.referenceCode}@guidednz.com`));
    lines.push(`DTSTAMP:${dtstamp}`);
    lines.push(`DTSTART:${toIcalUtc(dtstart)}`);
    lines.push(`DTEND:${toIcalUtc(dtend)}`);
    lines.push(fold(`SUMMARY:${escapeText(summary)}`));
    lines.push(fold(`DESCRIPTION:${escapeText(descParts)}`));
    if (b.pickupLocation) {
      lines.push(fold(`LOCATION:${escapeText(b.pickupLocation)}`));
    }
    lines.push(`STATUS:${toIcalStatus(b.status)}`);
    lines.push("END:VEVENT");
  }

  // ── Partner bookings ─────────────────────────────────────────────────────
  for (const pb of allPartnerBookings) {
    const productName = productMap.get(pb.productId) ?? "Tour/Transfer";
    const summary = `[Partner] ${productName} - ${pb.customerName}`;
    const dtstart = bookingDateToUtc(pb.serviceDate, pb.pickupTimeMinutes);
    const dtend = new Date(dtstart.getTime() + 3 * 60 * 60 * 1000);

    const descParts = [
      `Ref: ${pb.referenceCode}`,
      `Status: ${pb.status}`,
      `Passengers: ${pb.numberOfPassengers}`,
      pb.customerEmail ? `Email: ${pb.customerEmail}` : null,
      pb.customerPhone ? `Phone: ${pb.customerPhone}` : null,
      pb.dropoffLocation ? `Drop-off: ${pb.dropoffLocation}` : null,
      pb.specialRequests ? `Notes: ${pb.specialRequests}` : null,
      `Retail: NZD $${(pb.retailPriceNzdCents / 100).toFixed(2)} | Net: NZD $${(pb.netPriceNzdCents / 100).toFixed(2)}`,
    ]
      .filter(Boolean)
      .join("\\n");

    lines.push("BEGIN:VEVENT");
    lines.push(fold(`UID:${pb.referenceCode}@guidednz.com`));
    lines.push(`DTSTAMP:${dtstamp}`);
    lines.push(`DTSTART:${toIcalUtc(dtstart)}`);
    lines.push(`DTEND:${toIcalUtc(dtend)}`);
    lines.push(fold(`SUMMARY:${escapeText(summary)}`));
    lines.push(fold(`DESCRIPTION:${escapeText(descParts)}`));
    if (pb.pickupLocation) {
      lines.push(fold(`LOCATION:${escapeText(pb.pickupLocation)}`));
    }
    lines.push(`STATUS:${toIcalStatus(pb.status)}`);
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");

  // RFC 5545 requires CRLF line endings
  return lines.join("\r\n") + "\r\n";
}
