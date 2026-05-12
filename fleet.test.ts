import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// ─── Admin context (role: admin user) ────────────────────────
function createAdminCtx(): TrpcContext {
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
      headers: {},
    } as TrpcContext["req"],
    res: {
      cookie: () => {},
      clearCookie: () => {},
    } as unknown as TrpcContext["res"],
  };
}

// ─── Test state shared across describes ──────────────────────
let createdVehicleId: number;
let createdInspectionId: number;
let createdRentalId: number;

describe("fleet.checklistItems", () => {
  it("returns exactly 21 checklist items", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const items = await caller.fleet.checklistItems();
    expect(items).toHaveLength(21);
  });

  it("includes all required checklist keys", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const items = await caller.fleet.checklistItems();
    const keys = items.map(i => i.key);
    expect(keys).toContain("time_wheels");
    expect(keys).toContain("fuel_level");
    expect(keys).toContain("brakes");
    expect(keys).toContain("steering");
    expect(keys).toContain("engine_oil");
    expect(keys).toContain("engine");
    expect(keys).toContain("body");
    expect(keys).toContain("licence_plates");
    expect(keys).toContain("headlights");
    expect(keys).toContain("turn_signals");
    expect(keys).toContain("tail_brake_lights");
    expect(keys).toContain("van_spill_first_aid_kit");
    expect(keys).toContain("side_mirrors");
  });
});

describe("fleet.vehicles", () => {
  it("creates a new vehicle with all fields", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const vehicle = await caller.fleet.vehicles.create({
      make: "Toyota",
      model: "HiAce",
      year: 2022,
      registration: "TST001",
      bodyStyle: "Van",
      fuel: "Diesel",
      transmission: "Automatic",
      colour: "White",
      seats: 12,
      currentOdometerKm: 45000,
      status: "available",
      notes: "Test vehicle for unit tests",
    });
    expect(vehicle).toBeDefined();
    expect(vehicle.id).toBeGreaterThan(0);
    expect(vehicle.make).toBe("Toyota");
    expect(vehicle.model).toBe("HiAce");
    expect(vehicle.registration).toBe("TST001");
    expect(vehicle.bodyStyle).toBe("Van");
    expect(vehicle.fuel).toBe("Diesel");
    createdVehicleId = vehicle.id;
  });

  it("lists all vehicles and includes the created vehicle", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const vehicles = await caller.fleet.vehicles.list();
    expect(Array.isArray(vehicles)).toBe(true);
    const found = vehicles.find(v => v.id === createdVehicleId);
    expect(found).toBeDefined();
    expect(found?.make).toBe("Toyota");
  });

  it("gets a vehicle by ID", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const vehicle = await caller.fleet.vehicles.getById({ id: createdVehicleId });
    expect(vehicle).toBeDefined();
    expect(vehicle?.id).toBe(createdVehicleId);
    expect(vehicle?.model).toBe("HiAce");
    expect(vehicle?.colour).toBe("White");
    expect(vehicle?.seats).toBe(12);
  });

  it("updates a vehicle status and odometer", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.fleet.vehicles.update({
      id: createdVehicleId,
      status: "maintenance",
      currentOdometerKm: 46500,
    });
    expect(result.success).toBe(true);
    const updated = await caller.fleet.vehicles.getById({ id: createdVehicleId });
    expect(updated?.status).toBe("maintenance");
    expect(updated?.currentOdometerKm).toBe(46500);
  });

  it("rejects vehicle creation with year below 1990", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    await expect(
      caller.fleet.vehicles.create({
        make: "Old",
        model: "Car",
        year: 1980,
        registration: "OLD001",
      })
    ).rejects.toThrow();
  });

  it("rejects vehicle creation with empty make", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    await expect(
      caller.fleet.vehicles.create({
        make: "",
        model: "Test",
        year: 2020,
        registration: "TST002",
      })
    ).rejects.toThrow();
  });
});

describe("fleet.stats", () => {
  it("returns fleet statistics with vehicle and inspection counts", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const stats = await caller.fleet.stats();
    expect(stats).toBeDefined();
    expect(typeof stats.totalVehicles).toBe("number");
    expect(typeof stats.totalInspections).toBe("number");
    expect(stats.totalVehicles).toBeGreaterThanOrEqual(1);
  });
});

describe("fleet.inspections", () => {
  it("creates a new inspection with full 21-item checklist", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    // Reset vehicle status to available first
    await caller.fleet.vehicles.update({ id: createdVehicleId, status: "available" });

    const checklist = {
      time_wheels: "working",
      fuel_level: "working",
      brakes: "working",
      steering: "working",
      engine_oil: "working",
      engine: "working",
      body: "working",
      licence_plates: "working",
      handtruck: "na",
      glasses: "working",
      wiper_blades: "working",
      wiper_fluids: "working",
      side_mirrors: "working",
      k10_mirrors: "na",
      van_spill_first_aid_kit: "working",
      refrigeration_unit: "na",
      reg_insurance_map_passport: "working",
      headlights: "working",
      turn_signals: "working",
      marker_lights: "working",
      tail_brake_lights: "working",
    };

    const inspection = await caller.fleet.inspections.create({
      fleetVehicleId: createdVehicleId,
      inspectorName: "Test Admin",
      odometerKm: 47000,
      result: "pass",
      checklist: JSON.stringify(checklist),
      passedItems: 18,
      totalItems: 21,
      notes: "All items checked, vehicle in good condition",
    });

    expect(inspection).toBeDefined();
    expect(inspection.id).toBeGreaterThan(0);
    expect(inspection.result).toBe("pass");
    expect(inspection.passedItems).toBe(18);
    expect(inspection.totalItems).toBe(21);
    expect(inspection.inspectorName).toBe("Test Admin");
    createdInspectionId = inspection.id;
  });

  it("lists all inspections and includes vehicle data", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const inspections = await caller.fleet.inspections.list();
    expect(Array.isArray(inspections)).toBe(true);
    const found = inspections.find(i => i.id === createdInspectionId);
    expect(found).toBeDefined();
    expect(found?.vehicle).toBeDefined();
    expect(found?.vehicle?.make).toBe("Toyota");
  });

  it("gets inspection by ID with vehicle and rental data", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const inspection = await caller.fleet.inspections.getById({ id: createdInspectionId });
    expect(inspection).toBeDefined();
    expect(inspection?.id).toBe(createdInspectionId);
    expect(inspection?.vehicle).toBeDefined();
    expect(inspection?.inspectorName).toBe("Test Admin");
    expect(inspection?.rental).toBeFalsy(); // no rental yet
  });

  it("lists inspections by vehicle ID", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const inspections = await caller.fleet.inspections.listByVehicle({
      fleetVehicleId: createdVehicleId,
    });
    expect(Array.isArray(inspections)).toBe(true);
    expect(inspections.length).toBeGreaterThanOrEqual(1);
    expect(inspections[0]?.fleetVehicleId).toBe(createdVehicleId);
  });

  it("exports CSV data with all required fields", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const csvData = await caller.fleet.inspections.exportCsv();
    expect(Array.isArray(csvData)).toBe(true);
    const row = csvData.find(r => r.id === createdInspectionId);
    expect(row).toBeDefined();
    expect(row?.vehicle).toContain("Toyota");
    expect(row?.registration).toBe("TST001");
    expect(row?.inspector).toBe("Test Admin");
    expect(row?.result).toBe("pass");
    expect(row?.passedItems).toBe(18);
    expect(row?.totalItems).toBe(21);
    expect(typeof row?.date).toBe("string");
  });
});

describe("fleet.rentals", () => {
  it("creates a rental agreement linked to an inspection", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const rental = await caller.fleet.rentals.create({
      fleetInspectionId: createdInspectionId,
      fleetVehicleId: createdVehicleId,
      renterName: "John Smith",
      renterPhone: "+64 21 123 4567",
      renterAddress: "123 Main St, Queenstown",
      renterEmail: "john@example.com",
      licenceNumber: "NZ12345678",
      licenceIssuedIn: "New Zealand",
      licenceExpiry: "2028-06-30",
      startDateTime: "2026-04-15T09:00",
      endDateTime: "2026-04-18T09:00",
      dailyRateCents: 12000,
      totalCents: 36000,
      bondCents: 40000,
      additionalChargesCents: 0,
      roadCondition: "2wd",
      insuranceOption: "peace_of_mind",
      ownerSignatureName: "Guided NZ",
      ownerSignatureDate: "2026-04-15",
      renterSignatureName: "John Smith",
      renterSignatureDate: "2026-04-15",
    });

    expect(rental).toBeDefined();
    expect(rental.id).toBeGreaterThan(0);
    expect(rental.renterName).toBe("John Smith");
    expect(rental.insuranceOption).toBe("peace_of_mind");
    expect(rental.totalCents).toBe(36000);
    expect(rental.bondCents).toBe(40000);
    createdRentalId = rental.id;

    // Vehicle should now be in_use
    const vehicle = await caller.fleet.vehicles.getById({ id: createdVehicleId });
    expect(vehicle?.status).toBe("in_use");
  });

  it("retrieves rental by inspection ID", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const rental = await caller.fleet.rentals.getByInspection({
      inspectionId: createdInspectionId,
    });
    expect(rental).toBeDefined();
    expect(rental?.renterName).toBe("John Smith");
    expect(rental?.licenceNumber).toBe("NZ12345678");
    expect(rental?.roadCondition).toBe("2wd");
  });

  it("inspection detail now includes rental data", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const inspection = await caller.fleet.inspections.getById({ id: createdInspectionId });
    expect(inspection?.rental).toBeDefined();
    expect(inspection?.rental?.renterName).toBe("John Smith");
  });

  it("lists all rentals with vehicle data", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const rentals = await caller.fleet.rentals.list();
    expect(Array.isArray(rentals)).toBe(true);
    const found = rentals.find(r => r.id === createdRentalId);
    expect(found).toBeDefined();
    expect(found?.vehicle).toBeDefined();
    expect(found?.vehicle?.make).toBe("Toyota");
  });

  it("completes a rental and marks vehicle as available", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.fleet.rentals.complete({
      id: createdRentalId,
      fleetVehicleId: createdVehicleId,
    });
    expect(result.success).toBe(true);

    const vehicle = await caller.fleet.vehicles.getById({ id: createdVehicleId });
    expect(vehicle?.status).toBe("available");
  });
});

describe("fleet.vehicles — cleanup", () => {
  it("deletes the test vehicle", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.fleet.vehicles.delete({ id: createdVehicleId });
    expect(result.success).toBe(true);

    const vehicle = await caller.fleet.vehicles.getById({ id: createdVehicleId });
    expect(vehicle).toBeUndefined();
  });
});
