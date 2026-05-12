/**
 * Partner Portal Router
 * Handles partner registration, auth, dashboard, bookings, and admin management.
 */
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, publicProcedure, protectedProcedure } from "../_core/trpc";
import {
  hashPassword,
  verifyPassword,
  createPartnerToken,
  verifyPartnerToken,
  getPartnerCookieOptions,
  PARTNER_COOKIE_NAME,
} from "../partnerAuth";
import {
  createPartner,
  getPartnerByEmail,
  getPartnerById,
  getAllPartners,
  updatePartner,
  deletePartner,
  getPartnerCommissions,
  upsertPartnerCommission,
  deletePartnerCommission,
  createPartnerBooking,
  getPartnerBookingsByPartnerId,
  getAllPartnerBookings,
  updatePartnerBooking,
  getPartnerBookingStats,
  getAllPartnerBookingStats,
  generatePartnerReferenceCode,
  getAllProducts,
  getPricingTiersByProductId,
  getPartnerCommissionForProduct,
  getPartnerBookingById,
} from "../db";
import { notifyOwner } from "../_core/notification";
import { sendAdminNotificationEmail, sendPartnerApprovalEmail, sendPartnerApplicationReceivedEmail, sendPartnerBookingStatusEmail } from "../_core/email";

// ─── Helper: parse partner cookie from raw header ────────────────────────
function parseCookie(cookieHeader: string | undefined, name: string): string | undefined {
  if (!cookieHeader) return undefined;
  const match = cookieHeader
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : undefined;
}

// ─── Middleware: require authenticated partner ────────────────────────────
const partnerProcedure = publicProcedure.use(async ({ ctx, next }) => {
  const rawCookie = ctx.req.headers.cookie as string | undefined;
  const token = parseCookie(rawCookie, PARTNER_COOKIE_NAME);
  if (!token) throw new TRPCError({ code: "UNAUTHORIZED", message: "Partner login required" });
  const payload = await verifyPartnerToken(token);
  if (!payload) throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid or expired session" });
  const partner = await getPartnerById(parseInt(payload.sub));
  if (!partner) throw new TRPCError({ code: "UNAUTHORIZED", message: "Partner not found" });
  if (partner.status !== "approved") throw new TRPCError({ code: "FORBIDDEN", message: "Partner account not approved" });
  return next({ ctx: { ...ctx, partner } });
});

// ─── Admin middleware (reuse existing admin check) ───────────────────────
const adminPartnerProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user?.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
  return next({ ctx });
});

export const partnerRouter = router({
  // ═══════════════════════════════════════════════════════════════════════
  // PUBLIC: Registration & Auth
  // ═══════════════════════════════════════════════════════════════════════

  register: publicProcedure
    .input(z.object({
      businessName: z.string().min(2).max(255),
      contactPerson: z.string().min(2).max(255),
      email: z.string().email().max(320),
      phone: z.string().max(30).optional(),
      password: z.string().min(8).max(128),
      partnerType: z.enum(["hotel", "agent", "operator"]).default("agent"),
    }))
    .mutation(async ({ input }) => {
      const existing = await getPartnerByEmail(input.email);
      if (existing) throw new TRPCError({ code: "CONFLICT", message: "Email already registered" });
      const passwordHash = await hashPassword(input.password);
      const partner = await createPartner({
        businessName: input.businessName,
        contactPerson: input.contactPerson,
        email: input.email,
        phone: input.phone || null,
        passwordHash,
        partnerType: input.partnerType,
      });
      // Notify admin via Manus platform + email to hello@guidednz.com
      const regTitle = "New Partner Registration";
      const regContent = `Business: ${input.businessName}\nContact: ${input.contactPerson}\nType: ${input.partnerType}\nEmail: ${input.email}\nPhone: ${input.phone || "Not provided"}\nAction: Please review and approve in the Admin → Partners tab.`;
      await notifyOwner({ title: regTitle, content: regContent });
      await sendAdminNotificationEmail({ title: regTitle, content: regContent }).catch((e) =>
        console.warn("[Email] Partner registration admin email failed:", e)
      );
      // Send application received confirmation to the applicant
      await sendPartnerApplicationReceivedEmail({
        contactPerson: input.contactPerson,
        businessName: input.businessName,
        email: input.email,
      }).catch((e) => console.warn("[Email] Partner application received email failed:", e));
      return { success: true, message: "Registration submitted. You will be notified once approved." };
    }),

  login: publicProcedure
    .input(z.object({
      email: z.string().email(),
      password: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      const partner = await getPartnerByEmail(input.email);
      if (!partner) throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid email or password" });
      const valid = await verifyPassword(input.password, partner.passwordHash);
      if (!valid) throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid email or password" });
      if (partner.status === "pending") throw new TRPCError({ code: "FORBIDDEN", message: "Your account is pending approval. You will be notified once approved." });
      if (partner.status === "rejected") throw new TRPCError({ code: "FORBIDDEN", message: "Your account application has been declined." });
      if (partner.status === "suspended") throw new TRPCError({ code: "FORBIDDEN", message: "Your account has been suspended. Please contact us." });
      const token = await createPartnerToken(partner.id, partner.email);
      ctx.res.cookie(PARTNER_COOKIE_NAME, token, getPartnerCookieOptions(ctx.req));
      return {
        success: true,
        partner: {
          id: partner.id,
          businessName: partner.businessName,
          contactPerson: partner.contactPerson,
          email: partner.email,
          partnerType: partner.partnerType,
        },
      };
    }),

  logout: publicProcedure.mutation(async ({ ctx }) => {
    ctx.res.clearCookie(PARTNER_COOKIE_NAME, { path: "/" });
    return { success: true };
  }),

  checkSession: publicProcedure.query(async ({ ctx }) => {
    const rawCookie = ctx.req.headers.cookie as string | undefined;
    const token = parseCookie(rawCookie, PARTNER_COOKIE_NAME);
    if (!token) return { authenticated: false, partner: null };
    const payload = await verifyPartnerToken(token);
    if (!payload) return { authenticated: false, partner: null };
    const partner = await getPartnerById(parseInt(payload.sub));
    if (!partner || partner.status !== "approved") return { authenticated: false, partner: null };
    return {
      authenticated: true,
      partner: {
        id: partner.id,
        businessName: partner.businessName,
        contactPerson: partner.contactPerson,
        email: partner.email,
        phone: partner.phone,
        partnerType: partner.partnerType,
        defaultCommissionPercent: partner.defaultCommissionPercent,
        tier: partner.tier,
        canPayLater: partner.canPayLater,
      },
    };
  }),

  // ═══════════════════════════════════════════════════════════════════════
  // PARTNER: Dashboard & Services
  // ═══════════════════════════════════════════════════════════════════════

  /** List all available services with partner's discounted rates */
  services: partnerProcedure.query(async ({ ctx }) => {
    const partner = (ctx as any).partner;
    const allProducts = await getAllProducts();
    const commissions = await getPartnerCommissions(partner.id);
    const commMap = new Map(commissions.map((c) => [c.productId, c.commissionPercent]));

    const result = [];
    for (const product of allProducts) {
      const tiers = await getPricingTiersByProductId(product.id);
      const commPercent = commMap.get(product.id) ?? partner.defaultCommissionPercent;
      result.push({
        product: {
          id: product.id,
          name: product.name,
          slug: product.slug,
          type: product.type,
          description: product.description,
        },
        commissionPercent: commPercent,
        tiers: tiers.map((t) => {
          const retailCents = t.priceNzdCents;
          const netCents = Math.round(retailCents * (1 - commPercent / 100));
          return {
            id: t.id,
            label: t.label,
            retailPrice: `$${(retailCents / 100).toLocaleString("en-NZ", { minimumFractionDigits: 0 })}`,
            retailPriceCents: retailCents,
            netPrice: `$${(netCents / 100).toLocaleString("en-NZ", { minimumFractionDigits: 0 })}`,
            netPriceCents: netCents,
            minPassengers: t.minPassengers,
            maxPassengers: t.maxPassengers,
          };
        }),
      });
    }
    return result;
  }),

  /** Partner's booking history */
  bookings: partnerProcedure.query(async ({ ctx }) => {
    const partner = (ctx as any).partner;
    return await getPartnerBookingsByPartnerId(partner.id);
  }),

  /** Partner's stats */
  stats: partnerProcedure.query(async ({ ctx }) => {
    const partner = (ctx as any).partner;
    return await getPartnerBookingStats(partner.id);
  }),

  // ═══════════════════════════════════════════════════════════════════════
  // PARTNER: Create Booking
  // ═══════════════════════════════════════════════════════════════════════

  createBooking: partnerProcedure
    .input(z.object({
      productId: z.number(),
      pricingTierId: z.number().optional(),
      serviceDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      pickupTimeMinutes: z.number().optional(),
      pickupLocation: z.string().max(500).optional(),
      dropoffLocation: z.string().max(500).optional(),
      numberOfPassengers: z.number().min(1).max(50),
      customerName: z.string().min(1).max(255),
      customerEmail: z.string().email().max(320).optional(),
      customerPhone: z.string().max(30).optional(),
      specialRequests: z.string().max(2000).optional(),
      paymentMethod: z.enum(["online", "invoice"]).default("online"),
    }))
    .mutation(async ({ input, ctx }) => {
      const partner = (ctx as any).partner;

      // Validate payment method
      if (input.paymentMethod === "invoice" && !partner.canPayLater) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Your account is not approved for invoice payments. Please use online payment." });
      }

      // Get pricing
      let retailCents = 0;
      if (input.pricingTierId) {
        const tiers = await getPricingTiersByProductId(input.productId);
        const tier = tiers.find((t) => t.id === input.pricingTierId);
        if (!tier) throw new TRPCError({ code: "NOT_FOUND", message: "Pricing tier not found" });
        retailCents = tier.priceNzdCents;
      } else {
        // If no tier specified, get the first matching tier by passenger count
        const tiers = await getPricingTiersByProductId(input.productId);
        const matchingTier = tiers.find(
          (t) => input.numberOfPassengers >= t.minPassengers && input.numberOfPassengers <= t.maxPassengers
        );
        if (matchingTier) {
          retailCents = matchingTier.priceNzdCents;
        } else if (tiers.length > 0) {
          retailCents = tiers[0].priceNzdCents;
        }
      }

      // Calculate commission
      const override = await getPartnerCommissionForProduct(partner.id, input.productId);
      const commPercent = override?.commissionPercent ?? partner.defaultCommissionPercent;
      const netCents = Math.round(retailCents * (1 - commPercent / 100));
      const commissionCents = retailCents - netCents;

      const referenceCode = generatePartnerReferenceCode();
      const booking = await createPartnerBooking({
        referenceCode,
        partnerId: partner.id,
        productId: input.productId,
        pricingTierId: input.pricingTierId ?? null,
        serviceDate: input.serviceDate,
        pickupTimeMinutes: input.pickupTimeMinutes ?? null,
        pickupLocation: input.pickupLocation ?? null,
        dropoffLocation: input.dropoffLocation ?? null,
        numberOfPassengers: input.numberOfPassengers,
        customerName: input.customerName,
        customerEmail: input.customerEmail ?? null,
        customerPhone: input.customerPhone ?? null,
        specialRequests: input.specialRequests ?? null,
        retailPriceNzdCents: retailCents,
        commissionPercent: commPercent,
        netPriceNzdCents: netCents,
        commissionAmountNzdCents: commissionCents,
        paymentMethod: input.paymentMethod,
        paymentStatus: input.paymentMethod === "invoice" ? "invoiced" : "unpaid",
        status: input.paymentMethod === "invoice" ? "confirmed" : "pending",
      });

      // Notify admin of new partner booking via Manus platform + email
      const bookTitle = `Partner Booking: ${referenceCode}`;
      const bookContent = `Reference: ${referenceCode}\nPartner: ${partner.businessName}\nCustomer: ${input.customerName}\nService Date: ${input.serviceDate}\nPassengers: ${input.numberOfPassengers}\nRetail Price: $${(retailCents / 100).toFixed(2)} NZD\nNet Price: $${(netCents / 100).toFixed(2)} NZD\nCommission: ${commPercent}%\nPayment Method: ${input.paymentMethod}`;
      await notifyOwner({ title: bookTitle, content: bookContent });
      await sendAdminNotificationEmail({ title: bookTitle, content: bookContent }).catch((e) =>
        console.warn("[Email] Partner booking email failed:", e)
      );

      return {
        success: true,
        booking: {
          id: booking.id,
          referenceCode,
          retailPriceCents: retailCents,
          netPriceCents: netCents,
          commissionPercent: commPercent,
          paymentMethod: input.paymentMethod,
          status: input.paymentMethod === "invoice" ? "confirmed" : "pending",
        },
      };
    }),

  // ═══════════════════════════════════════════════════════════════════════
  // PARTNER: Stripe Checkout for online payment
  // ═══════════════════════════════════════════════════════════════════════

  createCheckout: partnerProcedure
    .input(z.object({ bookingId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const partner = (ctx as any).partner;
      const booking = await getPartnerBookingById(input.bookingId);
      if (!booking) throw new TRPCError({ code: "NOT_FOUND", message: "Booking not found" });
      if (booking.partnerId !== partner.id) throw new TRPCError({ code: "FORBIDDEN" });
      if (booking.paymentStatus === "paid") throw new TRPCError({ code: "BAD_REQUEST", message: "Already paid" });

      // Dynamic import stripe
      const Stripe = (await import("stripe")).default;
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

      const origin = ctx.req.headers.origin || `${ctx.req.protocol}://${ctx.req.headers.host}`;
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        payment_method_types: ["card"],
        line_items: [{
          price_data: {
            currency: "nzd",
            product_data: {
              name: `Partner Booking ${booking.referenceCode}`,
              description: `Net partner price (${booking.commissionPercent}% commission applied)`,
            },
            unit_amount: booking.netPriceNzdCents,
          },
          quantity: 1,
        }],
        customer_email: partner.email,
        client_reference_id: booking.referenceCode,
        metadata: {
          partner_booking_id: booking.id.toString(),
          partner_id: partner.id.toString(),
          partner_name: partner.businessName,
        },
        allow_promotion_codes: true,
        success_url: `${origin}/partner/dashboard?payment=success&ref=${booking.referenceCode}`,
        cancel_url: `${origin}/partner/dashboard?payment=cancelled`,
      });

      return { checkoutUrl: session.url };
    }),

  // ═══════════════════════════════════════════════════════════════════════
  // ADMIN: Partner Management
  // ═══════════════════════════════════════════════════════════════════════

  adminList: adminPartnerProcedure.query(async () => {
    const allPartners = await getAllPartners();
    const stats = await getAllPartnerBookingStats();
    const statsMap = new Map(stats.map((s) => [s.partnerId, s]));
    return allPartners.map((p) => {
      const { passwordHash: _pw, ...rest } = p;
      return {
        ...rest,
        stats: statsMap.get(p.id) ?? { totalBookings: 0, totalRetailCents: 0, totalNetCents: 0, totalCommissionCents: 0 },
      };
    });
  }),

  adminApprove: adminPartnerProcedure
    .input(z.object({ partnerId: z.number() }))
    .mutation(async ({ input }) => {
      await updatePartner(input.partnerId, { status: "approved" });
      const partner = await getPartnerById(input.partnerId);
      if (partner) {
        // Send welcome email to partner
        await sendPartnerApprovalEmail({
          businessName: partner.businessName,
          contactPerson: partner.contactPerson,
          email: partner.email,
          commissionPercent: partner.defaultCommissionPercent,
        }).catch((e) => console.warn("[Email] Partner approval email failed:", e));
      }
      return { success: true, partner };
    }),

  adminReject: adminPartnerProcedure
    .input(z.object({ partnerId: z.number() }))
    .mutation(async ({ input }) => {
      await updatePartner(input.partnerId, { status: "rejected" });
      return { success: true };
    }),

  adminSuspend: adminPartnerProcedure
    .input(z.object({ partnerId: z.number() }))
    .mutation(async ({ input }) => {
      await updatePartner(input.partnerId, { status: "suspended" });
      return { success: true };
    }),

  adminUpdatePartner: adminPartnerProcedure
    .input(z.object({
      partnerId: z.number(),
      defaultCommissionPercent: z.number().min(0).max(100).optional(),
      tier: z.enum(["silver", "gold", "platinum"]).optional(),
      canPayLater: z.boolean().optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const { partnerId, ...data } = input;
      const updateData: Record<string, any> = {};
      if (data.defaultCommissionPercent !== undefined) updateData.defaultCommissionPercent = data.defaultCommissionPercent;
      if (data.tier !== undefined) updateData.tier = data.tier;
      if (data.canPayLater !== undefined) updateData.canPayLater = data.canPayLater;
      if (data.notes !== undefined) updateData.notes = data.notes;
      await updatePartner(partnerId, updateData);
      return { success: true };
    }),

  adminSetCommission: adminPartnerProcedure
    .input(z.object({
      partnerId: z.number(),
      productId: z.number(),
      commissionPercent: z.number().min(0).max(100),
    }))
    .mutation(async ({ input }) => {
      await upsertPartnerCommission(input);
      return { success: true };
    }),

  adminDeleteCommission: adminPartnerProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await deletePartnerCommission(input.id);
      return { success: true };
    }),

  adminGetCommissions: adminPartnerProcedure
    .input(z.object({ partnerId: z.number() }))
    .query(async ({ input }) => {
      return await getPartnerCommissions(input.partnerId);
    }),

  adminAllBookings: adminPartnerProcedure.query(async () => {
    const bookings = await getAllPartnerBookings();
    // Enrich with partner names
    const partnerMap = new Map<number, string>();
    for (const b of bookings) {
      if (!partnerMap.has(b.partnerId)) {
        const p = await getPartnerById(b.partnerId);
        partnerMap.set(b.partnerId, p?.businessName ?? "Unknown");
      }
    }
    return bookings.map((b) => ({
      ...b,
      partnerName: partnerMap.get(b.partnerId) ?? "Unknown",
    }));
  }),

  adminUpdateBookingStatus: adminPartnerProcedure
    .input(z.object({
      bookingId: z.number(),
      status: z.enum(["pending", "confirmed", "cancelled", "completed"]),
      adminNotes: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const updateData: Record<string, any> = { status: input.status };
      if (input.adminNotes !== undefined) updateData.adminNotes = input.adminNotes;
      await updatePartnerBooking(input.bookingId, updateData);

      // Send notification to partner
      try {
        const booking = await getPartnerBookingById(input.bookingId);
        if (booking) {
          const partner = await getPartnerById(booking.partnerId);
          if (partner) {
            await sendPartnerBookingStatusEmail({
              partnerEmail: partner.email,
              partnerBusinessName: partner.businessName,
              referenceCode: booking.referenceCode,
              customerName: booking.customerName,
              serviceDate: booking.serviceDate,
              newStatus: input.status,
            });
          }
        }
      } catch (e) {
        console.warn("[Email] Partner booking status notification failed:", e);
      }

      // Also notify admin
      try {
        const booking = await getPartnerBookingById(input.bookingId);
        if (booking) {
          await sendAdminNotificationEmail({
            title: `Partner Booking ${input.status}: ${booking.referenceCode}`,
            content: `Reference: ${booking.referenceCode}\nCustomer: ${booking.customerName}\nDate: ${booking.serviceDate}\nNew Status: ${input.status}`,
          });
        }
      } catch (e) {
        console.warn("[Email] Admin partner booking notification failed:", e);
      }

      return { success: true };
    }),

  adminMarkPaid: adminPartnerProcedure
    .input(z.object({ bookingId: z.number() }))
    .mutation(async ({ input }) => {
      await updatePartnerBooking(input.bookingId, { paymentStatus: "paid" });
      return { success: true };
    }),

  adminDeletePartner: adminPartnerProcedure
    .input(z.object({ partnerId: z.number() }))
    .mutation(async ({ input }) => {
      await deletePartner(input.partnerId);
      return { success: true };
    }),

  /** CSV export data for all partner bookings */
  adminExportBookings: adminPartnerProcedure.query(async () => {
    const bookings = await getAllPartnerBookings();
    const partnerMap = new Map<number, string>();
    for (const b of bookings) {
      if (!partnerMap.has(b.partnerId)) {
        const p = await getPartnerById(b.partnerId);
        partnerMap.set(b.partnerId, p?.businessName ?? "Unknown");
      }
    }
    return bookings.map((b) => ({
      referenceCode: b.referenceCode,
      partnerName: partnerMap.get(b.partnerId) ?? "Unknown",
      serviceDate: b.serviceDate,
      customerName: b.customerName,
      customerEmail: b.customerEmail,
      customerPhone: b.customerPhone,
      passengers: b.numberOfPassengers,
      retailPrice: (b.retailPriceNzdCents / 100).toFixed(2),
      commissionPercent: b.commissionPercent,
      netPrice: (b.netPriceNzdCents / 100).toFixed(2),
      commissionAmount: (b.commissionAmountNzdCents / 100).toFixed(2),
      paymentMethod: b.paymentMethod,
      paymentStatus: b.paymentStatus,
      status: b.status,
      createdAt: b.createdAt,
    }));
  }),
});
