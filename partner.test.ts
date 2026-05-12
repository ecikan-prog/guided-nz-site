import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import { PARTNER_COOKIE_NAME } from "./partnerAuth";

/* ── Helpers ──────────────────────────────────────────── */

type CookieCall = { name: string; value?: string; options: Record<string, unknown> };

function createPublicCtx() {
  const cookies: CookieCall[] = [];
  const cleared: CookieCall[] = [];
  const ctx: TrpcContext = {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      cookie: (name: string, value: string, options: Record<string, unknown>) => {
        cookies.push({ name, value, options });
      },
      clearCookie: (name: string, options: Record<string, unknown>) => {
        cleared.push({ name, options });
      },
    } as TrpcContext["res"],
  };
  return { ctx, cookies, cleared };
}

function createAdminCtx() {
  const cookies: CookieCall[] = [];
  const cleared: CookieCall[] = [];
  const ctx: TrpcContext = {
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
      cookie: (name: string, value: string, options: Record<string, unknown>) => {
        cookies.push({ name, value, options });
      },
      clearCookie: (name: string, options: Record<string, unknown>) => {
        cleared.push({ name, options });
      },
    } as TrpcContext["res"],
  };
  return { ctx, cookies, cleared };
}

/* ── Tests ────────────────────────────────────────────── */

describe("Partner Portal", () => {
  describe("partner.register", () => {
    it("registers a new partner and returns success", async () => {
      const { ctx } = createPublicCtx();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.partner.register({
        businessName: "Test Hotel " + Date.now(),
        contactPerson: "John Smith",
        email: `test-${Date.now()}@example.com`,
        phone: "+64 21 000 0000",
        password: "testpassword123",
        partnerType: "hotel",
      });

      expect(result.success).toBe(true);
      expect(result.message).toContain("submitted");
    });

    it("rejects duplicate email registration", async () => {
      const { ctx } = createPublicCtx();
      const caller = appRouter.createCaller(ctx);
      const email = `dup-${Date.now()}@example.com`;

      await caller.partner.register({
        businessName: "First Hotel",
        contactPerson: "Jane Doe",
        email,
        password: "testpassword123",
        partnerType: "hotel",
      });

      await expect(
        caller.partner.register({
          businessName: "Second Hotel",
          contactPerson: "Bob Smith",
          email,
          password: "testpassword456",
          partnerType: "agent",
        })
      ).rejects.toThrow(/already registered/i);
    });

    it("rejects short password", async () => {
      const { ctx } = createPublicCtx();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.partner.register({
          businessName: "Test Hotel",
          contactPerson: "John",
          email: `short-${Date.now()}@example.com`,
          password: "short",
          partnerType: "hotel",
        })
      ).rejects.toThrow();
    });
  });

  describe("partner.login", () => {
    it("rejects login with wrong email", async () => {
      const { ctx } = createPublicCtx();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.partner.login({
          email: "nonexistent@example.com",
          password: "testpassword123",
        })
      ).rejects.toThrow(/invalid/i);
    });

    it("rejects login for pending partner", async () => {
      const { ctx } = createPublicCtx();
      const caller = appRouter.createCaller(ctx);
      const email = `pending-${Date.now()}@example.com`;

      // Register first (status will be pending)
      await caller.partner.register({
        businessName: "Pending Hotel",
        contactPerson: "Pending Person",
        email,
        password: "testpassword123",
        partnerType: "hotel",
      });

      await expect(
        caller.partner.login({ email, password: "testpassword123" })
      ).rejects.toThrow(/pending/i);
    });
  });

  describe("partner.logout", () => {
    it("clears the partner session cookie", async () => {
      const { ctx, cleared } = createPublicCtx();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.partner.logout();

      expect(result.success).toBe(true);
      expect(cleared.length).toBeGreaterThanOrEqual(1);
      expect(cleared[0]?.name).toBe(PARTNER_COOKIE_NAME);
    });
  });

  describe("partner.checkSession", () => {
    it("returns unauthenticated when no cookie", async () => {
      const { ctx } = createPublicCtx();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.partner.checkSession();

      expect(result.authenticated).toBe(false);
      expect(result.partner).toBeNull();
    });
  });

  describe("Admin partner management", () => {
    it("lists all partners (admin)", async () => {
      const { ctx } = createAdminCtx();
      const caller = appRouter.createCaller(ctx);

      const partners = await caller.partner.adminList();
      expect(Array.isArray(partners)).toBe(true);
      // Each partner should have stats
      for (const p of partners) {
        expect(p).toHaveProperty("stats");
        expect(p).toHaveProperty("businessName");
        expect(p).not.toHaveProperty("passwordHash");
      }
    });

    it("rejects non-admin from listing partners", async () => {
      const { ctx } = createPublicCtx();
      // Set user as non-admin
      ctx.user = {
        id: 99,
        openId: "regular-user",
        email: "user@example.com",
        name: "Regular User",
        loginMethod: "manus",
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      };
      const caller = appRouter.createCaller(ctx);

      await expect(caller.partner.adminList()).rejects.toThrow();
    });

    it("approves a pending partner", async () => {
      const { ctx: pubCtx } = createPublicCtx();
      const pubCaller = appRouter.createCaller(pubCtx);

      const email = `approve-${Date.now()}@example.com`;
      await pubCaller.partner.register({
        businessName: "Approve Me Hotel",
        contactPerson: "Approve Person",
        email,
        password: "testpassword123",
        partnerType: "agent",
      });

      // Find the partner
      const { ctx: adminCtx } = createAdminCtx();
      const adminCaller = appRouter.createCaller(adminCtx);
      const partners = await adminCaller.partner.adminList();
      const target = partners.find((p: any) => p.email === email);
      expect(target).toBeDefined();
      expect(target!.status).toBe("pending");

      // Approve
      const result = await adminCaller.partner.adminApprove({ partnerId: target!.id });
      expect(result.success).toBe(true);

      // Verify approved
      const updated = await adminCaller.partner.adminList();
      const approved = updated.find((p: any) => p.id === target!.id);
      expect(approved!.status).toBe("approved");
    });

    it("rejects a partner", async () => {
      const { ctx: pubCtx } = createPublicCtx();
      const pubCaller = appRouter.createCaller(pubCtx);

      const email = `reject-${Date.now()}@example.com`;
      await pubCaller.partner.register({
        businessName: "Reject Me Hotel",
        contactPerson: "Reject Person",
        email,
        password: "testpassword123",
        partnerType: "operator",
      });

      const { ctx: adminCtx } = createAdminCtx();
      const adminCaller = appRouter.createCaller(adminCtx);
      const partners = await adminCaller.partner.adminList();
      const target = partners.find((p: any) => p.email === email);

      const result = await adminCaller.partner.adminReject({ partnerId: target!.id });
      expect(result.success).toBe(true);
    });

    it("updates partner commission and settings", async () => {
      const { ctx: pubCtx } = createPublicCtx();
      const pubCaller = appRouter.createCaller(pubCtx);

      const email = `update-${Date.now()}@example.com`;
      await pubCaller.partner.register({
        businessName: "Update Me Hotel",
        contactPerson: "Update Person",
        email,
        password: "testpassword123",
        partnerType: "hotel",
      });

      const { ctx: adminCtx } = createAdminCtx();
      const adminCaller = appRouter.createCaller(adminCtx);
      const partners = await adminCaller.partner.adminList();
      const target = partners.find((p: any) => p.email === email);

      const result = await adminCaller.partner.adminUpdatePartner({
        partnerId: target!.id,
        defaultCommissionPercent: 15,
        canPayLater: true,
        notes: "VIP partner",
      });
      expect(result.success).toBe(true);
    });

    it("views all partner bookings (admin)", async () => {
      const { ctx } = createAdminCtx();
      const caller = appRouter.createCaller(ctx);

      const bookings = await caller.partner.adminAllBookings();
      expect(Array.isArray(bookings)).toBe(true);
    });

    it("exports partner bookings data for CSV", async () => {
      const { ctx } = createAdminCtx();
      const caller = appRouter.createCaller(ctx);

      const exportData = await caller.partner.adminExportBookings();
      expect(Array.isArray(exportData)).toBe(true);
      // Each row should have CSV-ready fields
      if (exportData.length > 0) {
        expect(exportData[0]).toHaveProperty("referenceCode");
        expect(exportData[0]).toHaveProperty("partnerName");
        expect(exportData[0]).toHaveProperty("retailPrice");
        expect(exportData[0]).toHaveProperty("netPrice");
        expect(exportData[0]).toHaveProperty("commissionAmount");
      }
    });
  });
});
