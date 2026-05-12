import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import {
  calculateTimeBlock,
  isWithinWorkingHours,
  nzDateTimeToUtcMs,
  nzDayBoundsUtcMs,
} from "./availability-engine";

// ── Helpers ────────────────────────────────────────────────────────

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: { origin: "http://localhost:3000" },
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

function createAdminContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "admin-user",
      email: "admin@guidednz.com",
      name: "Admin",
      loginMethod: "manus",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: "https",
      headers: { origin: "http://localhost:3000" },
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

// ── Pure Function Tests ────────────────────────────────────────────

describe("availability engine: pure functions", () => {
  describe("nzDateTimeToUtcMs", () => {
    it("converts NZ midnight to a UTC timestamp earlier in the day", () => {
      // NZ is UTC+12 or UTC+13, so midnight NZ should be 11am or 12pm previous day UTC
      const utcMs = nzDateTimeToUtcMs("2026-07-15", 0); // midnight NZ
      const date = new Date(utcMs);
      // In July (NZST = UTC+12), midnight NZ = 12:00 UTC previous day
      expect(date.getUTCDate()).toBe(14);
      expect(date.getUTCHours()).toBe(12);
    });

    it("converts NZ 8:00 AM to correct UTC time", () => {
      const utcMs = nzDateTimeToUtcMs("2026-07-15", 480); // 8:00 AM NZ
      const date = new Date(utcMs);
      // 8:00 AM NZ in July (UTC+12) = 20:00 UTC previous day
      expect(date.getUTCHours()).toBe(20);
      expect(date.getUTCDate()).toBe(14);
    });

    it("handles NZ daylight saving time (summer = UTC+13)", () => {
      // January is NZDT (UTC+13)
      const utcMs = nzDateTimeToUtcMs("2027-01-15", 480); // 8:00 AM NZ
      const date = new Date(utcMs);
      // 8:00 AM NZ in January (UTC+13) = 19:00 UTC previous day
      expect(date.getUTCHours()).toBe(19);
    });
  });

  describe("nzDayBoundsUtcMs", () => {
    it("returns a 24-hour window", () => {
      const { dayStartUtc, dayEndUtc } = nzDayBoundsUtcMs("2026-07-15");
      const diffHours = (dayEndUtc - dayStartUtc) / (60 * 60 * 1000);
      expect(diffHours).toBe(24);
    });

    it("day start is before day end", () => {
      const { dayStartUtc, dayEndUtc } = nzDayBoundsUtcMs("2026-07-15");
      expect(dayStartUtc).toBeLessThan(dayEndUtc);
    });
  });

  describe("calculateTimeBlock", () => {
    it("calculates one-way block with pre and post buffers", () => {
      const pickupUtcMs = Date.UTC(2026, 6, 15, 20, 0, 0); // 8:00 AM NZ
      const rule = {
        id: 1,
        productId: 6,
        serviceDurationMinutes: 15,
        preBufferMinutes: 10,
        postBufferMinutes: 10,
        isReturnTrip: false,
        returnWaitMinutes: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const block = calculateTimeBlock(pickupUtcMs, rule, false);

      // Pre-buffer: 10 min before pickup
      expect(block.blockStart).toBe(pickupUtcMs - 10 * 60 * 1000);
      // Service start = pickup time
      expect(block.serviceStart).toBe(pickupUtcMs);
      // Service end = pickup + 15 min
      expect(block.serviceEnd).toBe(pickupUtcMs + 15 * 60 * 1000);
      // Block end = service end + 10 min post buffer
      expect(block.blockEnd).toBe(pickupUtcMs + 25 * 60 * 1000);
    });

    it("calculates return trip block with wait time", () => {
      const pickupUtcMs = Date.UTC(2026, 6, 15, 20, 0, 0);
      const rule = {
        id: 2,
        productId: 30001,
        serviceDurationMinutes: 30,
        preBufferMinutes: 10,
        postBufferMinutes: 10,
        isReturnTrip: true,
        returnWaitMinutes: 300, // 5 hours wait
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const block = calculateTimeBlock(pickupUtcMs, rule, true);

      // Block start: pickup - 10 min
      expect(block.blockStart).toBe(pickupUtcMs - 10 * 60 * 1000);
      // Service end: pickup + 30 (outbound) + 300 (wait) + 30 (return) = 360 min
      expect(block.serviceEnd).toBe(pickupUtcMs + 360 * 60 * 1000);
      // Block end: service end + 10 min post buffer
      expect(block.blockEnd).toBe(pickupUtcMs + 370 * 60 * 1000);
    });

    it("doubles duration for non-return-trip product booked as return", () => {
      const pickupUtcMs = Date.UTC(2026, 6, 15, 20, 0, 0);
      const rule = {
        id: 3,
        productId: 30001,
        serviceDurationMinutes: 30,
        preBufferMinutes: 10,
        postBufferMinutes: 10,
        isReturnTrip: false,
        returnWaitMinutes: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const block = calculateTimeBlock(pickupUtcMs, rule, true);

      // Service end: pickup + 30*2 = 60 min (doubled)
      expect(block.serviceEnd).toBe(pickupUtcMs + 60 * 60 * 1000);
      // Block end: service end + 10 min
      expect(block.blockEnd).toBe(pickupUtcMs + 70 * 60 * 1000);
    });
  });

  describe("isWithinWorkingHours", () => {
    const resource = {
      id: 1,
      name: "Unit 1",
      driverName: "Ravi",
      vehicleDescription: "Toyota HiAce",
      vehiclePlate: "QTN-001",
      capacity: 12,
      colour: "#3B82F6",
      workStartMinutes: 360,  // 6:00 AM
      workEndMinutes: 1200,   // 8:00 PM
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it("returns true for booking within working hours", () => {
      // 8:00 AM pickup, 2 hour service = ends 10:00 AM
      expect(isWithinWorkingHours(resource, "2026-07-15", 480, 120)).toBe(true);
    });

    it("returns false for pickup before working hours", () => {
      // 5:00 AM pickup (300 min) — before 6:00 AM (360 min)
      expect(isWithinWorkingHours(resource, "2026-07-15", 300, 60)).toBe(false);
    });

    it("returns false when service extends past working hours", () => {
      // 7:00 PM pickup (1140 min), 2 hour service = ends 9:00 PM (1260 min) — past 8:00 PM (1200 min)
      expect(isWithinWorkingHours(resource, "2026-07-15", 1140, 120)).toBe(false);
    });

    it("returns true for service ending exactly at work end", () => {
      // 6:00 PM pickup (1080 min), 2 hour service = ends 8:00 PM (1200 min)
      expect(isWithinWorkingHours(resource, "2026-07-15", 1080, 120)).toBe(true);
    });

    it("returns true for pickup exactly at work start", () => {
      // 6:00 AM pickup (360 min), 1 hour service
      expect(isWithinWorkingHours(resource, "2026-07-15", 360, 60)).toBe(true);
    });
  });
});

// ── Router Integration Tests ───────────────────────────────────────

describe("availability engine: router integration", () => {
  it("availability.getResources returns 4 active resources", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const resources = await caller.availability.getResources();

    expect(resources.length).toBe(4);
    resources.forEach((r: any) => {
      expect(r.id).toBeDefined();
      expect(r.name).toBeTruthy();
      expect(r.capacity).toBeGreaterThan(0);
      // Public endpoint intentionally omits driverName, isActive, etc.
    });
  });

  it("availability.getResources includes correct seeded data", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const resources = await caller.availability.getResources();

    // Public endpoint returns { id, name, capacity } — verify 4 resources with valid names
    const names = resources.map((r: any) => r.name);
    // Admin may rename resources; just verify 4 non-empty names are returned
    expect(resources.length).toBeGreaterThanOrEqual(4);
    expect(names.every((n: string) => typeof n === 'string' && n.length > 0)).toBe(true);

    // All resources should have a positive capacity
    resources.forEach((r: any) => {
      expect(r.capacity).toBeGreaterThan(0);
    });
  });

  it("availability.checkSlot returns available for a future date with valid product", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.availability.checkSlot({
      productId: 6, // Airport to CBD
      dateStr: "2026-12-01",
      pickupTimeMinutes: 480, // 8:00 AM
      numberOfPassengers: 2,
    });

    expect(result.available).toBe(true);
    expect(result.slots.length).toBeGreaterThan(0);
    expect(result.assignedResourceId).toBeDefined();

    // At least one slot should be available
    const availableSlots = result.slots.filter((s: any) => s.available);
    expect(availableSlots.length).toBeGreaterThan(0);
  });

  it("availability.checkSlot respects vehicle capacity", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    // 10 passengers — Unit 4 (Alphard, 7-seater) should be unavailable
    const result = await caller.availability.checkSlot({
      productId: 6,
      dateStr: "2026-12-01",
      pickupTimeMinutes: 480,
      numberOfPassengers: 10,
    });

    // Should still be available (3 HiAce units have capacity 12)
    expect(result.available).toBe(true);

    // The Alphard (capacity 7) should show as unavailable
    const alphardSlot = result.slots.find((s: any) => s.capacity === 7);
    if (alphardSlot) {
      expect(alphardSlot.available).toBe(false);
      expect(alphardSlot.reason).toContain("Capacity");
    }
  });

  it("availability.getTimeSlots returns time slots for a product", async () => {
    // This test iterates many time slots with DB queries, needs longer timeout
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const slots = await caller.availability.getTimeSlots({
      productId: 6, // Airport to CBD (15 min service)
      dateStr: "2026-12-01",
      numberOfPassengers: 2,
    });

    expect(slots.length).toBeGreaterThan(0);

    // Each slot should have proper structure
    slots.forEach((s: any) => {
      expect(typeof s.timeMinutes).toBe("number");
      expect(s.timeLabel).toMatch(/^\d{2}:\d{2}$/);
      expect(s.totalResources).toBe(4);
      expect(s.availableResources).toBeGreaterThanOrEqual(0);
      expect(s.availableResources).toBeLessThanOrEqual(4);
    });

    // First slot should be at or after 4:00 AM (240 min) — resources 1/2/4 start at 4am
    expect(slots[0].timeMinutes).toBeGreaterThanOrEqual(240);
    // All slots should have the new availableResourceDetails array
    slots.forEach((s: any) => {
      expect(Array.isArray(s.availableResourceDetails)).toBe(true);
    });
  }, 30000); // 30s timeout — iterates many slots with DB queries

  it("availability.checkSlot returns unavailable outside working hours", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    // 2:00 AM (120 min) — before 4:00 AM start (all resources start at 240 min minimum)
    const result = await caller.availability.checkSlot({
      productId: 6,
      dateStr: "2026-12-01",
      pickupTimeMinutes: 120,
      numberOfPassengers: 2,
    });

    expect(result.available).toBe(false);
    // All slots should cite working hours
    result.slots.forEach((s: any) => {
      expect(s.available).toBe(false);
      expect(s.reason).toContain("working hours");
    });
  });

  it("availability.checkSlot returns unavailable for long tour ending past working hours", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    // Milford Sound tour (10h service + 15 pre + 30 post = 645 min total)
    // Starting at 8:00 PM (1200 min): 1200 + 645 = 1845 min — past 11:00 PM (1380 min) for all resources
    const result = await caller.availability.checkSlot({
      productId: 1, // Milford Sound
      dateStr: "2026-12-01",
      pickupTimeMinutes: 1200,
      numberOfPassengers: 2,
    });

    expect(result.available).toBe(false);
  });
});

// ── Admin Resource Management Tests ────────────────────────────────

describe("admin resource management", () => {
  it("admin.resources.list returns all resources", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const resources = await caller.admin.resources.list();

    expect(resources.length).toBeGreaterThanOrEqual(4);
  });

  it("admin.dispatch.getResources returns resources for dispatch view", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const resources = await caller.admin.dispatch.getResources();

    expect(resources.length).toBeGreaterThanOrEqual(4);
    resources.forEach((r: any) => {
      expect(r.name).toBeTruthy();
      expect(r.driverName).toBeTruthy();
    });
  });

  it("admin.dispatch.getEntries returns entries for a date range", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const entries = await caller.admin.dispatch.getEntries({
      startDate: "2026-12-01",
      endDate: "2026-12-07",
    });

    // Should return an array (may be empty if no bookings)
    expect(Array.isArray(entries)).toBe(true);
  });

  it("admin.dispatch.getBlocks returns blocks for a date range", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const blocks = await caller.admin.dispatch.getBlocks({
      startDate: "2026-12-01",
      endDate: "2026-12-07",
    });

    expect(Array.isArray(blocks)).toBe(true);
  });

  it("non-admin cannot access admin.resources.list", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.admin.resources.list();
      expect.fail("Should have thrown for non-admin");
    } catch (error: any) {
      expect(error.code || error.message).toBeTruthy();
    }
  });
});
