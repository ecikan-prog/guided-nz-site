import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, adminProcedure } from "./_core/trpc";
import {
  verifyAdminCredentials,
  createAdminToken,
  verifyAdminToken,
  getAdminCookieOptions,
  ADMIN_COOKIE_NAME,
} from "./_core/adminAuth";
import {
  getAllTours, getTourById,
  getAllProducts, getProductsByType, getProductById, getProductBySlug,
  createProduct, updateProduct, deleteProduct,
  getPricingTiersByProductId, getPricingTierById, createPricingTier, updatePricingTier, deletePricingTier, getAllPricingTiers,
  getAllVehicles, getVehicleById, createVehicle, updateVehicle, deleteVehicle,
  getBlockedDates, getAvailabilityForDateRange, setAvailability, removeAvailabilityBlock,
  getAllCustomers, getCustomerById, getCustomerByEmail, upsertCustomer,
  generateReferenceCode, createBooking, getBookingById, getBookingByReferenceCode,
  getAllBookings, updateBooking, deleteBooking, getBookingCountForProductDate, incrementCustomerBookingCount,
  getBookingByStripeSession, getBookingsByCustomerId,
  getAllPartnerBookings, getAllFleetRentals, getAllPartners,
} from "./db";
import { notifyOwner } from "./_core/notification";
import { ENV } from "./_core/env";
import { createCheckoutSession, processRefund } from "./stripe";
import { sendBookingConfirmationEmails, sendAdminNotificationEmail, sendBookingCancellationEmail, sendBookingStatusUpdateEmail, BookingEmailData } from "./_core/email";
import { sendWhatsAppConfirmation } from "./whatsapp";
import { partnerRouter } from "./routers/partner";
import { fleetRouter } from "./routers/fleet";
import {
  checkAvailability,
  getAvailableTimeSlots,
  getActiveResources,
  getAllResources,
  getResourceById,
  getDurationRule,
  getAllDurationRules,
  assignResourceToBooking,
  reassignBooking,
  unassignResource,
  createResource,
  updateResource,
  deleteResource,
  createResourceBlock,
  deleteResourceBlock,
  getAllResourceBlocks,
  getResourceBlocksForRange,
  getDispatchEntries,
  upsertDurationRule,
  nzDateTimeToUtcMs,
  calculateTimeBlock,
} from "./availability-engine";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  /* ── Legacy tours (backward compat for existing pages) ───── */
  tours: router({
    list: publicProcedure.query(async () => await getAllTours()),
    getById: publicProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => await getTourById(input.id)),
  }),

  /* ── Products (tours + transfers) ────────────────────────── */
  products: router({
    list: publicProcedure.query(async () => await getAllProducts()),
    listByType: publicProcedure.input(z.object({ type: z.enum(["tour", "transfer"]) })).query(async ({ input }) => await getProductsByType(input.type)),
    getById: publicProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => await getProductById(input.id)),
    getBySlug: publicProcedure.input(z.object({ slug: z.string() })).query(async ({ input }) => await getProductBySlug(input.slug)),