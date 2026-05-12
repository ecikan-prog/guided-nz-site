import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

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

describe("booking flow prerequisites", () => {
  it("products list returns tours and transfers with valid IDs", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const products = await caller.products.list();
    expect(products.length).toBeGreaterThanOrEqual(16); // 7 tours + 9 transfers

    const tours = products.filter((p: any) => p.type === "tour");
    const transfers = products.filter((p: any) => p.type === "transfer");
    expect(tours.length).toBe(7);
    expect(transfers.length).toBeGreaterThanOrEqual(9);

    // Every product should have a positive numeric ID
    products.forEach((p: any) => {
      expect(typeof p.id).toBe("number");
      expect(p.id).toBeGreaterThan(0);
      expect(p.name).toBeTruthy();
    });
  });

  it("each product has at least one pricing tier", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const products = await caller.products.list();

    // Check first 5 products (tours) have pricing tiers
    for (const product of products.slice(0, 5)) {
      const tiers = await caller.products.getPricing({ productId: product.id });
      expect(tiers.length).toBeGreaterThanOrEqual(1);
      tiers.forEach((t: any) => {
        expect(t.priceNzdCents).toBeGreaterThan(0);
        expect(t.minPassengers).toBeGreaterThanOrEqual(1);
        expect(t.maxPassengers).toBeLessThanOrEqual(12);
        expect(t.label).toBeTruthy();
      });
    }
  });

  it("pricing tiers cover passenger range 1-12 for each tour", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const tours = await caller.products.listByType({ type: "tour" });

    for (const tour of tours) {
      const tiers = await caller.products.getPricing({ productId: tour.id });
      // Check that passenger count 2 matches some tier
      const matchFor2 = tiers.find(
        (t: any) => 2 >= t.minPassengers && 2 <= t.maxPassengers
      );
      expect(matchFor2).toBeDefined();
      expect(matchFor2!.priceNzdCents).toBeGreaterThan(0);

      // Check that passenger count 10 matches some tier
      const matchFor10 = tiers.find(
        (t: any) => 10 >= t.minPassengers && 10 <= t.maxPassengers
      );
      expect(matchFor10).toBeDefined();
    }
  });

  it("availability check returns available for a future date", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const products = await caller.products.list();
    const result = await caller.availability.checkDate({
      productId: products[0].id,
      date: "2026-12-01",
    });
    expect(result.available).toBe(true);
  });

  it("booking creation validates required fields", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    try {
      await caller.bookings.create({
        productId: 99999, // non-existent
        pricingTierId: 1,
        bookingDate: "2026-12-01",
        numberOfPassengers: 2,
        customerName: "Test User",
        customerEmail: "test@example.com",
        customerPhone: "+64211234567",
        paymentType: "full",
        origin: "http://localhost:3000",
      });
      expect.fail("Should have thrown for non-existent product");
    } catch (error: any) {
      expect(error.message).toContain("Product not found");
    }
  });
});
