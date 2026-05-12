import { float, int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, bigint } from "drizzle-orm/mysql-core";

/* ── Users ──────────────────────────────────────────────────── */

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/* ── Products (tours + transfers) ───────────────────────────── */

export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  /** Unique slug for API use, e.g. "milford-sound", "airport-cbd" */
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  /** "tour" or "transfer" */
  type: mysqlEnum("productType", ["tour", "transfer"]).notNull(),
  /** Sub-category for transfers: "airport", "regional", "long_distance" */
  category: varchar("category", { length: 50 }),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  /** Duration in hours (e.g. 10.0 for full day, 0.5 for airport transfer) */
  duration: float("duration"),
  location: varchar("location", { length: 255 }),
  /** Route for transfers, e.g. "Queenstown Airport ↔ Queenstown CBD" */
  route: varchar("route", { length: 255 }),
  highlights: text("highlights"),
  whatsIncluded: text("whatsIncluded"),
  imageUrl: varchar("imageUrl", { length: 500 }),
  gallery: text("gallery"),
  /** Max bookings per day for this product (0 = unlimited) */
  maxBookingsPerDay: int("maxBookingsPerDay").default(0).notNull(),
  /** Whether this product is active/visible */
  isActive: boolean("isActive").default(true).notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

/* ── Pricing Tiers ──────────────────────────────────────────── */

export const pricingTiers = mysqlTable("pricing_tiers", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("productId").notNull(),
  /** e.g. "Standard (1-4 pax)", "Mid-size (4-7 pax)", "Large (7-12 pax)" */
  label: varchar("label", { length: 100 }).notNull(),
  minPassengers: int("minPassengers").notNull(),
  maxPassengers: int("maxPassengers").notNull(),
  /** Price in NZD cents (e.g. 98000 = $980.00) */
  priceNzdCents: int("priceNzdCents").notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PricingTier = typeof pricingTiers.$inferSelect;
export type InsertPricingTier = typeof pricingTiers.$inferInsert;

/* ── Vehicles ───────────────────────────────────────────────── */

export const vehicles = mysqlTable("vehicles", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  /** e.g. "sedan", "suv", "van", "minibus" */
  type: varchar("vehicleType", { length: 50 }).notNull(),
  capacity: int("capacity").notNull(),
  description: text("description"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Vehicle = typeof vehicles.$inferSelect;
export type InsertVehicle = typeof vehicles.$inferInsert;

/* ── Availability (blocked dates) ───────────────────────────── */

export const availability = mysqlTable("availability", {
  id: int("id").autoincrement().primaryKey(),
  /** Product ID (null = global block) */
  productId: int("productId"),
  /** Date in YYYY-MM-DD format */
  date: varchar("date", { length: 10 }).notNull(),
  /** Whether this date is blocked */
  isBlocked: boolean("isBlocked").default(true).notNull(),
  /** Override max bookings for this specific date (null = use product default) */
  maxBookingsOverride: int("maxBookingsOverride"),
  note: text("note"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Availability = typeof availability.$inferSelect;
export type InsertAvailability = typeof availability.$inferInsert;

/* ── Customers ──────────────────────────────────────────────── */

export const customers = mysqlTable("customers", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 30 }),
  /** Stripe customer ID for repeat bookings */
  stripeCustomerId: varchar("stripeCustomerId", { length: 100 }),
  totalBookings: int("totalBookings").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = typeof customers.$inferInsert;

/* ── Bookings ───────────────────────────────────────────────── */

export const bookings = mysqlTable("bookings", {
  id: int("id").autoincrement().primaryKey(),
  /** Reference code for customer-facing use, e.g. "GNZ-20260329-001" */
  referenceCode: varchar("referenceCode", { length: 50 }).notNull().unique(),
  productId: int("productId").notNull(),
  pricingTierId: int("pricingTierId"),
  customerId: int("customerId").notNull(),
  /** Snapshot of customer name at booking time — preserved independently of the shared customer record */
  customerName: varchar("customerName", { length: 255 }),
  /** Snapshot of customer email at booking time */
  customerEmail: varchar("customerEmail", { length: 320 }),
  /** Snapshot of customer phone at booking time */
  customerPhone: varchar("customerPhone", { length: 30 }),
  vehicleId: int("vehicleId"),
  /** Assigned resource (driver+vehicle) ID */
  resourceId: int("resourceId"),
  /** Booking date in YYYY-MM-DD format */
  bookingDate: varchar("bookingDate", { length: 10 }).notNull(),
  /** Pickup time as minutes from midnight in NZ time (e.g. 480 = 08:00) */
  pickupTimeMinutes: int("pickupTimeMinutes"),
  /** Computed block start as UTC ms timestamp (for conflict checks) */
  blockStartTime: bigint("blockStartTime", { mode: "number" }),
  /** Computed block end as UTC ms timestamp (for conflict checks) */
  blockEndTime: bigint("blockEndTime", { mode: "number" }),
  /** Booking source: public website, admin manual, agent portal */
  bookingSource: varchar("bookingSource", { length: 20 }).default("public").notNull(),
  numberOfPassengers: int("numberOfPassengers").notNull(),
  pickupLocation: varchar("pickupLocation", { length: 500 }),
  dropoffLocation: varchar("dropoffLocation", { length: 500 }),
  specialRequests: text("specialRequests"),
  /** Total price in NZD cents */
  totalPriceNzdCents: int("totalPriceNzdCents").notNull(),
  /** Amount paid so far in NZD cents */
  amountPaidNzdCents: int("amountPaidNzdCents").default(0).notNull(),
  /** "full" or "deposit" */
  paymentType: varchar("paymentType", { length: 20 }).default("full").notNull(),
  /** Booking status */
  status: mysqlEnum("bookingStatus", ["pending", "confirmed", "cancelled", "refunded", "completed"]).default("pending").notNull(),
  /** Stripe Payment Intent ID for tracking */
  stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 100 }),
  /** Stripe Checkout Session ID */
  stripeCheckoutSessionId: varchar("stripeCheckoutSessionId", { length: 100 }),
  /** Payment status from Stripe */
  paymentStatus: varchar("paymentStatus", { length: 50 }).default("unpaid").notNull(),
  /** Refund amount in NZD cents (if any) */
  refundAmountNzdCents: int("refundAmountNzdCents").default(0).notNull(),
  /** 20% deposit amount in NZD cents (calculated when booking created with deposit payment) */
  depositAmountNzdCents: int("depositAmountNzdCents").default(0).notNull(),
  /** Total amount paid so far in NZD cents (replaces amountPaidNzdCents for clarity) */
  totalPaidNzdCents: int("totalPaidNzdCents").default(0).notNull(),
  /** Balance due in NZD cents (totalPriceNzdCents - totalPaidNzdCents) */
  balanceDueNzdCents: int("balanceDueNzdCents").notNull(),
  /** Payment status: unpaid, deposit_paid, fully_paid */
  paymentStatusEnum: mysqlEnum("paymentStatusEnum", ["unpaid", "deposit_paid", "fully_paid"]).default("unpaid").notNull(),
  /** Stripe Payment ID for tracking (can be Payment Intent or Checkout Session ID) */
  stripePaymentId: varchar("stripePaymentId", { length: 100 }),
  /** Admin notes */
  adminNotes: text("adminNotes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = typeof bookings.$inferInsert;

/* ── Resources (driver + vehicle pairs) ─────────────────────── */

export const resources = mysqlTable("resources", {
  id: int("id").autoincrement().primaryKey(),
  /** Display name, e.g. "Unit 1 — Toyota HiAce (Ravi)" */
  name: varchar("name", { length: 255 }).notNull(),
  /** Driver name */
  driverName: varchar("driverName", { length: 255 }).notNull(),
  /** Vehicle description */
  vehicleDescription: varchar("vehicleDescription", { length: 255 }),
  /** Vehicle registration / plate */
  vehiclePlate: varchar("vehiclePlate", { length: 20 }),
  /** Max passenger capacity */
  capacity: int("capacity").notNull().default(12),
  /** Hex colour for calendar display */
  colour: varchar("colour", { length: 7 }).default("#3B82F6").notNull(),
  /** Working hours start (minutes from midnight, e.g. 360 = 06:00) */
  workStartMinutes: int("workStartMinutes").default(360).notNull(),
  /** Working hours end (minutes from midnight, e.g. 1200 = 20:00) */
  workEndMinutes: int("workEndMinutes").default(1200).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Resource = typeof resources.$inferSelect;
export type InsertResource = typeof resources.$inferInsert;

/* ── Resource Blocks (maintenance, time-off, manual blocks) ── */

export const resourceBlocks = mysqlTable("resource_blocks", {
  id: int("id").autoincrement().primaryKey(),
  resourceId: int("resourceId").notNull(),
  /** Block start as UTC ms timestamp */
  startTime: bigint("startTime", { mode: "number" }).notNull(),
  /** Block end as UTC ms timestamp */
  endTime: bigint("endTime", { mode: "number" }).notNull(),
  /** Reason: "maintenance", "time_off", "manual" */
  reason: varchar("reason", { length: 50 }).notNull(),
  note: text("note"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ResourceBlock = typeof resourceBlocks.$inferSelect;
export type InsertResourceBlock = typeof resourceBlocks.$inferInsert;

/* ── Product Duration Rules ────────────────────────────────── */

export const productDurationRules = mysqlTable("product_duration_rules", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("productId").notNull(),
  /** Service duration in minutes */
  serviceDurationMinutes: int("serviceDurationMinutes").notNull(),
  /** Buffer before service in minutes (e.g. vehicle prep) */
  preBufferMinutes: int("preBufferMinutes").default(15).notNull(),
  /** Buffer after service in minutes (e.g. return drive, cleaning) */
  postBufferMinutes: int("postBufferMinutes").default(15).notNull(),
  /** Whether this is a return trip (blocks resource for outbound + wait + return) */
  isReturnTrip: boolean("isReturnTrip").default(false).notNull(),
  /** For return trips: additional wait time in minutes at destination */
  returnWaitMinutes: int("returnWaitMinutes").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ProductDurationRule = typeof productDurationRules.$inferSelect;
export type InsertProductDurationRule = typeof productDurationRules.$inferInsert;

/* ── Partners ──────────────────────────────────────────────── */

export const partners = mysqlTable("partners", {
  id: int("id").autoincrement().primaryKey(),
  businessName: varchar("businessName", { length: 255 }).notNull(),
  contactPerson: varchar("contactPerson", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  phone: varchar("phone", { length: 30 }),
  /** bcrypt-hashed password */
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  /** Partner type: hotel, agent, operator */
  partnerType: varchar("partnerType", { length: 50 }).default("agent").notNull(),
  /** Approval status */
  status: mysqlEnum("partnerStatus", ["pending", "approved", "rejected", "suspended"]).default("pending").notNull(),
  /** Default commission percentage (e.g. 15 = 15%) */
  defaultCommissionPercent: float("defaultCommissionPercent").default(15).notNull(),
  /** Partner tier: silver, gold, platinum */
  tier: mysqlEnum("partnerTier", ["silver", "gold", "platinum"]).default("silver").notNull(),
  /** Whether partner can use "Pay Later / Invoice" */
  canPayLater: boolean("canPayLater").default(false).notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Partner = typeof partners.$inferSelect;
export type InsertPartner = typeof partners.$inferInsert;

/* ── Partner Commission Overrides ─────────────────────────── */

export const partnerCommissions = mysqlTable("partner_commissions", {
  id: int("id").autoincrement().primaryKey(),
  partnerId: int("partnerId").notNull(),
  productId: int("productId").notNull(),
  /** Override commission % for this specific product (null = use partner default) */
  commissionPercent: float("commissionPercent").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PartnerCommission = typeof partnerCommissions.$inferSelect;
export type InsertPartnerCommission = typeof partnerCommissions.$inferInsert;

/* ── Partner Bookings ─────────────────────────────────────── */

export const partnerBookings = mysqlTable("partner_bookings", {
  id: int("id").autoincrement().primaryKey(),
  /** Reference code, e.g. "PB-20260412-001" */
  referenceCode: varchar("referenceCode", { length: 50 }).notNull().unique(),
  partnerId: int("partnerId").notNull(),
  productId: int("productId").notNull(),
  pricingTierId: int("pricingTierId"),
  /** Service date in YYYY-MM-DD */
  serviceDate: varchar("serviceDate", { length: 10 }).notNull(),
  /** Pickup time as minutes from midnight NZ time */
  pickupTimeMinutes: int("pickupTimeMinutes"),
  pickupLocation: varchar("pickupLocation", { length: 500 }),
  dropoffLocation: varchar("dropoffLocation", { length: 500 }),
  numberOfPassengers: int("numberOfPassengers").notNull(),
  /** Customer details (the end customer, not the partner) */
  customerName: varchar("customerName", { length: 255 }).notNull(),
  customerEmail: varchar("customerEmail", { length: 320 }),
  customerPhone: varchar("customerPhone", { length: 30 }),
  specialRequests: text("specialRequests"),
  /** Retail price in NZD cents */
  retailPriceNzdCents: int("retailPriceNzdCents").notNull(),
  /** Commission percentage applied */
  commissionPercent: float("commissionPercent").notNull(),
  /** Net (partner) price in NZD cents = retail * (1 - commission/100) */
  netPriceNzdCents: int("netPriceNzdCents").notNull(),
  /** Commission amount in NZD cents = retail - net */
  commissionAmountNzdCents: int("commissionAmountNzdCents").notNull(),
  /** Payment method: online (paid now) or invoice (pay later) */
  paymentMethod: mysqlEnum("paymentMethod", ["online", "invoice"]).default("online").notNull(),
  /** Payment status */
  paymentStatus: varchar("paymentStatus", { length: 50 }).default("unpaid").notNull(),
  /** Stripe Payment Intent ID (if paid online) */
  stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 100 }),
  /** Booking status */
  status: mysqlEnum("partnerBookingStatus", ["pending", "confirmed", "cancelled", "completed"]).default("pending").notNull(),
  /** Admin notes */
  adminNotes: text("adminNotes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PartnerBooking = typeof partnerBookings.$inferSelect;
export type InsertPartnerBooking = typeof partnerBookings.$inferInsert;

/* ── Legacy tours table (kept for backward compatibility) ──── */

export const tours = mysqlTable("tours", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  duration: float("duration").notNull(),
  location: varchar("location", { length: 255 }).notNull(),
  description: text("description"),
  highlights: text("highlights"),
  bestStops: varchar("bestStops", { length: 500 }),
  pricing: text("pricing"),
  imageUrl: varchar("imageUrl", { length: 500 }),
  gallery: text("gallery"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Tour = typeof tours.$inferSelect;
export type InsertTour = typeof tours.$inferInsert;

/* ── Fleet Vehicles (rental / hire fleet) ────────────────────── */

export const fleetVehicles = mysqlTable("fleet_vehicles", {
  id: int("id").autoincrement().primaryKey(),
  make: varchar("make", { length: 100 }).notNull(),
  model: varchar("model", { length: 100 }).notNull(),
  year: int("year").notNull(),
  /** Registration / rego plate */
  registration: varchar("registration", { length: 20 }).notNull().unique(),
  /** Body style: SUV, Sedan, Van, Hatchback, Ute, Wagon, Minibus */
  bodyStyle: varchar("bodyStyle", { length: 50 }).default("SUV").notNull(),
  /** Fuel type: Petrol, Diesel, Hybrid, Electric */
  fuel: varchar("fuel", { length: 30 }).default("Petrol").notNull(),
  /** Transmission: Automatic, Manual */
  transmission: varchar("transmission", { length: 20 }).default("Automatic").notNull(),
  /** Vehicle colour */
  colour: varchar("colour", { length: 50 }),
  /** Seats capacity */
  seats: int("seats").default(5).notNull(),
  /** Current odometer reading in km */
  currentOdometerKm: int("currentOdometerKm").default(0).notNull(),
  /** Status: available, in_use, maintenance, retired */
  status: varchar("fleetStatus", { length: 20 }).default("available").notNull(),
  /** Optional notes */
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type FleetVehicle = typeof fleetVehicles.$inferSelect;
export type InsertFleetVehicle = typeof fleetVehicles.$inferInsert;

/* ── Fleet Inspections (pre-hire precheck) ───────────────────── */

export const fleetInspections = mysqlTable("fleet_inspections", {
  id: int("id").autoincrement().primaryKey(),
  fleetVehicleId: int("fleetVehicleId").notNull(),
  /** Inspector name (auto-filled from admin login) */
  inspectorName: varchar("inspectorName", { length: 255 }).notNull(),
  /** Inspector user ID */
  inspectorUserId: int("inspectorUserId"),
  /** Odometer reading at time of inspection */
  odometerKm: int("odometerKm").notNull(),
  /** Overall result: pass or fail */
  result: varchar("inspectionResult", { length: 10 }).notNull(),
  /** JSON-encoded checklist: { key: "working" | "not_working" | "na" } */
  checklist: text("checklist").notNull(),
  /** Number of items that passed */
  passedItems: int("passedItems").default(0).notNull(),
  /** Total checklist items */
  totalItems: int("totalItems").default(0).notNull(),
  /** General notes / comments */
  notes: text("notes"),
  /** JSON-encoded damage photos: { rightSide: string[], leftSide: string[], backFront: string[], interior: string[] } */
  damagePhotos: text("damagePhotos"),
  /** Inspection date/time as UTC ms timestamp */
  inspectedAt: bigint("inspectedAt", { mode: "number" }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FleetInspection = typeof fleetInspections.$inferSelect;
export type InsertFleetInspection = typeof fleetInspections.$inferInsert;

/* ── Fleet Rentals (rental agreement tied to inspection) ─────── */

export const fleetRentals = mysqlTable("fleet_rentals", {
  id: int("id").autoincrement().primaryKey(),
  /** Links to the inspection this rental is attached to */
  fleetInspectionId: int("fleetInspectionId").notNull(),
  fleetVehicleId: int("fleetVehicleId").notNull(),
  /** Renter details */
  renterName: varchar("renterName", { length: 255 }).notNull(),
  renterPhone: varchar("renterPhone", { length: 50 }),
  renterAddress: text("renterAddress"),
  renterEmail: varchar("renterEmail", { length: 320 }),
  /** Driver's licence */
  licenceNumber: varchar("licenceNumber", { length: 100 }),
  licenceIssuedIn: varchar("licenceIssuedIn", { length: 100 }),
  licenceExpiry: varchar("licenceExpiry", { length: 20 }),
  /** Licence photo URLs (front and back) */
  licencePhotoFront: text("licencePhotoFront"),
  licencePhotoBack: text("licencePhotoBack"),
  /** Additional drivers as JSON array [{name, phone, licenceNumber, licencePhotoFront, licencePhotoBack, issuedIn, expiry}] */
  additionalDrivers: text("additionalDrivers"),
  /** Rental period */
  startDateTime: varchar("startDateTime", { length: 30 }).notNull(),
  endDateTime: varchar("endDateTime", { length: 30 }).notNull(),
  /** Charges in NZD (stored as cents) */
  dailyRateCents: int("dailyRateCents").notNull(),
  totalCents: int("totalCents").notNull(),
  bondCents: int("bondCents").default(0).notNull(),
  additionalChargesCents: int("additionalChargesCents").default(0).notNull(),
  /** Road conditions: 2wd or 4wd */
  roadCondition: varchar("roadCondition", { length: 10 }).default("2wd").notNull(),
  /** Insurance: basic, peace_of_mind, or reduce_risk */
  insuranceOption: varchar("insuranceOption", { length: 30 }).default("basic").notNull(),
  /** Digital signatures as base64 data URLs */
  ownerSignature: text("ownerSignature"),
  ownerSignatureName: varchar("ownerSignatureName", { length: 255 }),
  ownerSignatureDate: varchar("ownerSignatureDate", { length: 20 }),
  renterSignature: text("renterSignature"),
  renterSignatureName: varchar("renterSignatureName", { length: 255 }),
  renterSignatureDate: varchar("renterSignatureDate", { length: 20 }),
  /** Status: active, completed, cancelled */
  status: varchar("rentalStatus", { length: 20 }).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FleetRental = typeof fleetRentals.$inferSelect;
export type InsertFleetRental = typeof fleetRentals.$inferInsert;
