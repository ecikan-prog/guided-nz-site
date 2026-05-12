import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock db module
vi.mock("./db", () => ({
  getAllBookings: vi.fn(),
  getAllPartnerBookings: vi.fn(),
  getAllProducts: vi.fn(),
}));

import { generateIcalFeed } from "./ical";
import * as db from "./db";

const mockBookings = [
  {
    id: 1,
    referenceCode: "GNZ-20260415-TEST",
    productId: 1,
    customerId: 1,
    customerName: "John Smith",
    customerEmail: "john@example.com",
    customerPhone: "+6421000000",
    bookingDate: "2026-04-20",
    pickupTimeMinutes: 540, // 09:00 NZT
    pickupLocation: "Queenstown Airport",
    dropoffLocation: "Wanaka",
    numberOfPassengers: 2,
    specialRequests: "Wheelchair accessible",
    totalPriceNzdCents: 20000,
    amountPaidNzdCents: 20000,
    status: "confirmed",
  },
  {
    id: 2,
    referenceCode: "GNZ-20260416-CANC",
    productId: 2,
    customerId: 2,
    customerName: "Jane Doe",
    customerEmail: "jane@example.com",
    customerPhone: null,
    bookingDate: "2026-04-21",
    pickupTimeMinutes: null, // no pickup time
    pickupLocation: null,
    dropoffLocation: null,
    numberOfPassengers: 1,
    specialRequests: null,
    totalPriceNzdCents: 15000,
    amountPaidNzdCents: 0,
    status: "cancelled",
  },
];

const mockPartnerBookings = [
  {
    id: 1,
    referenceCode: "PB-20260415-TEST",
    productId: 1,
    partnerId: 1,
    customerName: "Partner Customer",
    customerEmail: "partner@example.com",
    customerPhone: "+6421111111",
    serviceDate: "2026-04-22",
    pickupTimeMinutes: 600, // 10:00 NZT
    pickupLocation: "Queenstown CBD",
    dropoffLocation: "Milford Sound",
    numberOfPassengers: 4,
    specialRequests: null,
    retailPriceNzdCents: 50000,
    netPriceNzdCents: 40000,
    commissionPercent: 20,
    commissionAmountNzdCents: 10000,
    status: "confirmed",
  },
];

const mockProducts = [
  { id: 1, name: "Queenstown to Wanaka Transfer" },
  { id: 2, name: "Airport Shuttle" },
];

describe("iCal feed generator", () => {
  beforeEach(() => {
    vi.mocked(db.getAllBookings).mockResolvedValue(mockBookings as any);
    vi.mocked(db.getAllPartnerBookings).mockResolvedValue(mockPartnerBookings as any);
    vi.mocked(db.getAllProducts).mockResolvedValue(mockProducts as any);
  });

  it("generates a valid VCALENDAR wrapper", async () => {
    const ics = await generateIcalFeed();
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("END:VCALENDAR");
    expect(ics).toContain("VERSION:2.0");
    expect(ics).toContain("X-WR-CALNAME:Guided NZ Bookings");
    expect(ics).toContain("PRODID:-//GuidedNZ//GuidedNZ Bookings//EN");
  });

  it("uses CRLF line endings throughout", async () => {
    const ics = await generateIcalFeed();
    // Every line should end with \r\n
    const lines = ics.split("\r\n");
    expect(lines.length).toBeGreaterThan(5);
    // No bare \n without preceding \r
    const bareNewlines = ics.split("\n").filter(l => !l.endsWith("\r") && l !== "");
    expect(bareNewlines.length).toBe(0);
  });

  it("includes a VEVENT for each direct booking", async () => {
    const ics = await generateIcalFeed();
    expect(ics).toContain("UID:GNZ-20260415-TEST@guidednz.com");
    expect(ics).toContain("UID:GNZ-20260416-CANC@guidednz.com");
  });

  it("includes a VEVENT for each partner booking", async () => {
    const ics = await generateIcalFeed();
    expect(ics).toContain("UID:PB-20260415-TEST@guidednz.com");
    expect(ics).toContain("[Partner]");
  });

  it("maps booking status to iCal STATUS correctly", async () => {
    const ics = await generateIcalFeed();
    // Parse VEVENT blocks
    const eventBlocks = ics.split("BEGIN:VEVENT").slice(1).map(b => b.split("END:VEVENT")[0]);
    // Find confirmed booking block (contains the reference code, possibly folded)
    const confirmedBlock = eventBlocks.find(b => b.replace(/\r\n /g, "").includes("GNZ-20260415-TEST"));
    expect(confirmedBlock).toBeDefined();
    expect(confirmedBlock).toContain("STATUS:CONFIRMED");
    // Find cancelled booking block
    const cancelledBlock = eventBlocks.find(b => b.replace(/\r\n /g, "").includes("GNZ-20260416-CANC"));
    expect(cancelledBlock).toBeDefined();
    expect(cancelledBlock).toContain("STATUS:CANCELLED");
  });

  it("includes customer name in SUMMARY", async () => {
    const ics = await generateIcalFeed();
    expect(ics).toContain("John Smith");
    expect(ics).toContain("Jane Doe");
    expect(ics).toContain("Partner Customer");
  });

  it("uses product name in SUMMARY", async () => {
    const ics = await generateIcalFeed();
    expect(ics).toContain("Queenstown to Wanaka Transfer");
    expect(ics).toContain("Airport Shuttle");
  });

  it("includes LOCATION when pickup location is present", async () => {
    const ics = await generateIcalFeed();
    expect(ics).toContain("LOCATION:Queenstown Airport");
    expect(ics).toContain("LOCATION:Queenstown CBD");
  });

  it("omits LOCATION when pickup location is null", async () => {
    const ics = await generateIcalFeed();
    // The cancelled booking has no pickupLocation — verify no empty LOCATION line
    const lines = ics.split("\r\n");
    const emptyLocations = lines.filter(l => l === "LOCATION:");
    expect(emptyLocations.length).toBe(0);
  });

  it("handles booking with no pickup time (defaults to 09:00 NZT)", async () => {
    const ics = await generateIcalFeed();
    // Jane Doe has no pickupTimeMinutes — should still have valid DTSTART
    expect(ics).toContain("UID:GNZ-20260416-CANC@guidednz.com");
    // 09:00 NZT = 21:00 UTC previous day (UTC+12)
    // 2026-04-21 09:00 NZT = 2026-04-20T21:00:00Z
    expect(ics).toContain("DTSTART:20260420T210000Z");
  });

  it("includes booking reference in DESCRIPTION", async () => {
    const ics = await generateIcalFeed();
    expect(ics).toContain("Ref: GNZ-20260415-TEST");
    expect(ics).toContain("Ref: PB-20260415-TEST");
  });

  it("returns empty VCALENDAR when no bookings exist", async () => {
    vi.mocked(db.getAllBookings).mockResolvedValue([]);
    vi.mocked(db.getAllPartnerBookings).mockResolvedValue([]);
    const ics = await generateIcalFeed();
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("END:VCALENDAR");
    expect(ics).not.toContain("BEGIN:VEVENT");
  });
});
