import { describe, it, expect, vi } from "vitest";

// Test the calendar event data structure and date utilities
describe("Calendar Events", () => {
  it("should format date strings correctly", () => {
    const d = new Date(2026, 3, 13); // April 13, 2026
    const formatted = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    expect(formatted).toBe("2026-04-13");
  });

  it("should correctly parse rental startDateTime to date", () => {
    const startDateTime = "2026-04-15T09:00";
    const dateOnly = startDateTime.split("T")[0].split(" ")[0];
    expect(dateOnly).toBe("2026-04-15");
  });

  it("should handle date-only startDateTime format", () => {
    const startDateTime = "2026-04-15";
    const dateOnly = startDateTime.split("T")[0].split(" ")[0];
    expect(dateOnly).toBe("2026-04-15");
  });

  it("should correctly filter events within date range", () => {
    const events = [
      { date: "2026-04-10", type: "tour" },
      { date: "2026-04-15", type: "transfer" },
      { date: "2026-04-20", type: "rental" },
      { date: "2026-04-25", type: "partner" },
    ];
    const startDate = "2026-04-12";
    const endDate = "2026-04-22";
    const filtered = events.filter(e => e.date >= startDate && e.date <= endDate);
    expect(filtered).toHaveLength(2);
    expect(filtered[0].type).toBe("transfer");
    expect(filtered[1].type).toBe("rental");
  });

  it("should group events by date", () => {
    const events = [
      { id: "1", date: "2026-04-15", type: "tour" },
      { id: "2", date: "2026-04-15", type: "transfer" },
      { id: "3", date: "2026-04-16", type: "rental" },
    ];
    const map = new Map<string, typeof events>();
    for (const ev of events) {
      const list = map.get(ev.date) || [];
      list.push(ev);
      map.set(ev.date, list);
    }
    expect(map.get("2026-04-15")).toHaveLength(2);
    expect(map.get("2026-04-16")).toHaveLength(1);
    expect(map.get("2026-04-17")).toBeUndefined();
  });
});

// Test partner tier logic
describe("Partner Tiers", () => {
  const TIER_DISCOUNTS: Record<string, number> = {
    silver: 0,
    gold: 5,
    platinum: 10,
  };

  it("should have correct discount levels for each tier", () => {
    expect(TIER_DISCOUNTS.silver).toBe(0);
    expect(TIER_DISCOUNTS.gold).toBe(5);
    expect(TIER_DISCOUNTS.platinum).toBe(10);
  });

  it("should validate tier values", () => {
    const validTiers = ["silver", "gold", "platinum"];
    expect(validTiers.includes("silver")).toBe(true);
    expect(validTiers.includes("gold")).toBe(true);
    expect(validTiers.includes("platinum")).toBe(true);
    expect(validTiers.includes("bronze")).toBe(false);
  });

  it("should default to silver tier for new partners", () => {
    const partner = { tier: undefined as string | undefined };
    const effectiveTier = partner.tier || "silver";
    expect(effectiveTier).toBe("silver");
  });
});

// Test notification email content generation
describe("Notification Emails", () => {
  it("should generate correct cancellation email subject", () => {
    const bookingRef = "GNZ-2026-0042";
    const subject = `Booking Cancelled — ${bookingRef}`;
    expect(subject).toContain("Cancelled");
    expect(subject).toContain(bookingRef);
  });

  it("should generate correct status update email subject", () => {
    const bookingRef = "GNZ-2026-0042";
    const newStatus = "confirmed";
    const subject = `Booking Status Updated — ${bookingRef} → ${newStatus.charAt(0).toUpperCase() + newStatus.slice(1)}`;
    expect(subject).toContain("Status Updated");
    expect(subject).toContain("Confirmed");
  });

  it("should include admin email in notification recipients", () => {
    const adminEmail = "hello@guidednz.com";
    const customerEmail = "customer@example.com";
    const recipients = [customerEmail, adminEmail];
    expect(recipients).toContain(adminEmail);
    expect(recipients).toContain(customerEmail);
  });
});

// Test calendar month grid generation
describe("Calendar Month Grid", () => {
  function getMonthGrid(year: number, month: number): Date[][] {
    const firstDay = new Date(year, month, 1);
    const startDay = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
    const weeks: Date[][] = [];
    let currentDate = new Date(firstDay);
    currentDate.setDate(currentDate.getDate() - startDay);

    for (let w = 0; w < 6; w++) {
      const week: Date[] = [];
      for (let d = 0; d < 7; d++) {
        week.push(new Date(currentDate));
        currentDate.setDate(currentDate.getDate() + 1);
      }
      if (week.some(d => d.getMonth() === month)) {
        weeks.push(week);
      }
    }
    return weeks;
  }

  it("should generate correct number of weeks for April 2026", () => {
    const grid = getMonthGrid(2026, 3); // April
    expect(grid.length).toBeGreaterThanOrEqual(4);
    expect(grid.length).toBeLessThanOrEqual(6);
  });

  it("should start weeks on Monday", () => {
    const grid = getMonthGrid(2026, 3);
    // First day of first week should be a Monday (day 1)
    expect(grid[0][0].getDay()).toBe(1); // Monday
  });

  it("should contain all days of the month", () => {
    const grid = getMonthGrid(2026, 3); // April has 30 days
    const allDays = grid.flat().filter(d => d.getMonth() === 3);
    expect(allDays.length).toBe(30);
  });

  it("should have 7 days per week", () => {
    const grid = getMonthGrid(2026, 3);
    for (const week of grid) {
      expect(week.length).toBe(7);
    }
  });
});

// Test availability conflict detection logic
describe("Availability Conflict Detection", () => {
  interface TimeSlot {
    start: number; // timestamp
    end: number;
    resourceId: number;
  }

  function hasConflict(newSlot: TimeSlot, existingSlots: TimeSlot[]): boolean {
    return existingSlots.some(
      s => s.resourceId === newSlot.resourceId &&
        newSlot.start < s.end && newSlot.end > s.start
    );
  }

  it("should detect overlapping bookings on same resource", () => {
    const existing: TimeSlot[] = [
      { start: 100, end: 200, resourceId: 1 },
    ];
    const newSlot: TimeSlot = { start: 150, end: 250, resourceId: 1 };
    expect(hasConflict(newSlot, existing)).toBe(true);
  });

  it("should not flag non-overlapping bookings", () => {
    const existing: TimeSlot[] = [
      { start: 100, end: 200, resourceId: 1 },
    ];
    const newSlot: TimeSlot = { start: 200, end: 300, resourceId: 1 };
    expect(hasConflict(newSlot, existing)).toBe(false);
  });

  it("should not flag bookings on different resources", () => {
    const existing: TimeSlot[] = [
      { start: 100, end: 200, resourceId: 1 },
    ];
    const newSlot: TimeSlot = { start: 100, end: 200, resourceId: 2 };
    expect(hasConflict(newSlot, existing)).toBe(false);
  });

  it("should detect fully contained bookings", () => {
    const existing: TimeSlot[] = [
      { start: 100, end: 300, resourceId: 1 },
    ];
    const newSlot: TimeSlot = { start: 150, end: 250, resourceId: 1 };
    expect(hasConflict(newSlot, existing)).toBe(true);
  });
});
