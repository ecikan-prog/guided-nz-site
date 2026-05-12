/**
 * Centralized Resource-Based Availability Engine
 * 
 * This engine is the single source of truth for all booking availability checks.
 * It is used by:
 *  - Public website bookings
 *  - Admin manual bookings
 *  - Future agent portal bookings
 * 
 * Core concepts:
 *  - A "resource" = driver + assigned vehicle (4 total)
 *  - Each booking blocks a resource for: preBuffer + serviceDuration + postBuffer
 *  - Conflicts are detected by time-range overlap on the same resource
 *  - Working hours constrain when a resource can be scheduled
 *  - Resource blocks (maintenance, time-off) further restrict availability
 */

import { eq, and, sql, not, inArray } from "drizzle-orm";
import { getDb } from "./db";
import {
  resources,
  resourceBlocks,
  productDurationRules,
  bookings,
  type Resource,
  type ProductDurationRule,
} from "../drizzle/schema";

// ── NZ Timezone Helpers ──────────────────────────────────────────

const NZ_TZ = "Pacific/Auckland";

/**
 * Convert a booking date (YYYY-MM-DD) + pickup time (minutes from midnight in NZ)
 * to a UTC millisecond timestamp.
 */
export function nzDateTimeToUtcMs(dateStr: string, minutesFromMidnight: number): number {
  // Build an NZ local datetime string
  const hours = Math.floor(minutesFromMidnight / 60);
  const mins = minutesFromMidnight % 60;
  const nzStr = `${dateStr}T${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}:00`;
  
  // Create a formatter that outputs the UTC offset for NZ at this datetime
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: NZ_TZ,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
    hour12: false,
  });
  
  // Use a temporary date to find the NZ offset
  // Parse the NZ local time by creating a date and adjusting
  const tempDate = new Date(`${dateStr}T12:00:00Z`);
  const nzParts = formatter.formatToParts(tempDate);
  const utcParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(tempDate);
  
  const nzHour = parseInt(nzParts.find(p => p.type === "hour")?.value || "0");
  const utcHour = parseInt(utcParts.find(p => p.type === "hour")?.value || "0");
  const nzDay = parseInt(nzParts.find(p => p.type === "day")?.value || "0");
  const utcDay = parseInt(utcParts.find(p => p.type === "day")?.value || "0");
  
  // Calculate offset in hours (NZ is ahead of UTC)
  let offsetHours = nzHour - utcHour + (nzDay - utcDay) * 24;
  
  // NZ offset is typically +12 or +13 (NZDT)
  const offsetMs = offsetHours * 60 * 60 * 1000;
  
  // Build the UTC timestamp
  const localMs = new Date(`${dateStr}T${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}:00Z`).getTime();
  return localMs - offsetMs;
}

/**
 * Get the start and end of a day in NZ time as UTC ms timestamps.
 */
export function nzDayBoundsUtcMs(dateStr: string): { dayStartUtc: number; dayEndUtc: number } {
  const dayStartUtc = nzDateTimeToUtcMs(dateStr, 0);
  const dayEndUtc = nzDateTimeToUtcMs(dateStr, 24 * 60); // midnight next day
  return { dayStartUtc, dayEndUtc };
}

// ── Duration Calculation ─────────────────────────────────────────

export interface TimeBlock {
  blockStart: number; // UTC ms
  blockEnd: number;   // UTC ms
  serviceStart: number; // UTC ms (actual pickup)
  serviceEnd: number;   // UTC ms (actual dropoff)
}

/**
 * Calculate the total time block a booking would occupy on a resource.
 */
export function calculateTimeBlock(
  pickupUtcMs: number,
  rule: ProductDurationRule,
  isReturn: boolean = false
): TimeBlock {
  const preBufferMs = rule.preBufferMinutes * 60 * 1000;
  const serviceDurationMs = rule.serviceDurationMinutes * 60 * 1000;
  const postBufferMs = rule.postBufferMinutes * 60 * 1000;
  
  const serviceStart = pickupUtcMs;
  let serviceEnd: number;
  let blockEnd: number;
  
  if (isReturn && rule.isReturnTrip) {
    // Return trip: outbound + wait + return
    const returnWaitMs = rule.returnWaitMinutes * 60 * 1000;
    serviceEnd = serviceStart + serviceDurationMs + returnWaitMs + serviceDurationMs;
    blockEnd = serviceEnd + postBufferMs;
  } else if (isReturn) {
    // Non-return-trip product booked as return: double the service duration
    serviceEnd = serviceStart + serviceDurationMs * 2;
    blockEnd = serviceEnd + postBufferMs;
  } else {
    serviceEnd = serviceStart + serviceDurationMs;
    blockEnd = serviceEnd + postBufferMs;
  }
  
  const blockStart = serviceStart - preBufferMs;
  
  return { blockStart, blockEnd, serviceStart, serviceEnd };
}

// ── Core Availability Queries ────────────────────────────────────

/**
 * Get all active resources.
 */
export async function getActiveResources(): Promise<Resource[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(resources).where(eq(resources.isActive, true));
}

/**
 * Get all resources (including inactive) for admin.
 */
export async function getAllResources(): Promise<Resource[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(resources);
}

/**
 * Get a resource by ID.
 */
export async function getResourceById(id: number): Promise<Resource | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(resources).where(eq(resources.id, id)).limit(1);
  return result[0];
}

/**
 * Get the duration rule for a product.
 */
export async function getDurationRule(productId: number): Promise<ProductDurationRule | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(productDurationRules)
    .where(eq(productDurationRules.productId, productId)).limit(1);
  return result[0];
}

/**
 * Get all duration rules.
 */
export async function getAllDurationRules(): Promise<ProductDurationRule[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(productDurationRules);
}

/**
 * Get existing bookings that overlap a time range on a specific resource.
 * Excludes cancelled and refunded bookings.
 */
export async function getConflictingBookings(
  resourceId: number,
  blockStart: number,
  blockEnd: number,
  excludeBookingId?: number
): Promise<any[]> {
  const db = await getDb();
  if (!db) return [];
  
  const conditions = [
    eq(bookings.resourceId, resourceId),
    sql`${bookings.blockStartTime} < ${blockEnd}`,
    sql`${bookings.blockEndTime} > ${blockStart}`,
    sql`${bookings.status} NOT IN ('cancelled', 'refunded')`,
  ];
  
  if (excludeBookingId) {
    conditions.push(sql`${bookings.id} != ${excludeBookingId}`);
  }
  
  return await db.select().from(bookings).where(and(...conditions));
}

/**
 * Get resource blocks that overlap a time range.
 */
export async function getConflictingBlocks(
  resourceId: number,
  blockStart: number,
  blockEnd: number
): Promise<any[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(resourceBlocks).where(and(
    eq(resourceBlocks.resourceId, resourceId),
    sql`${resourceBlocks.startTime} < ${blockEnd}`,
    sql`${resourceBlocks.endTime} > ${blockStart}`,
  ));
}

/**
 * Check if a time block falls within a resource's working hours.
 * Working hours are defined in NZ local time (minutes from midnight).
 */
export function isWithinWorkingHours(
  resource: Resource,
  dateStr: string,
  pickupTimeMinutes: number,
  totalDurationMinutes: number
): boolean {
  const endTimeMinutes = pickupTimeMinutes + totalDurationMinutes;
  return pickupTimeMinutes >= resource.workStartMinutes && endTimeMinutes <= resource.workEndMinutes;
}

// ── Main Availability Check ──────────────────────────────────────

export interface AvailabilitySlot {
  resourceId: number;
  resourceName: string;
  driverName: string;
  vehicleDescription: string | null;
  capacity: number;
  colour: string;
  available: boolean;
  reason?: string;
}

export interface AvailabilityResult {
  available: boolean;
  slots: AvailabilitySlot[];
  /** The first available resource, if any */
  assignedResourceId?: number;
}

/**
 * Check availability for a specific product, date, and pickup time.
 * Returns which resources are available and auto-assigns the first one.
 * 
 * This is the SINGLE entry point used by all booking flows:
 *  - Public website
 *  - Admin manual booking
 *  - Agent portal
 */
export async function checkAvailability(params: {
  productId: number;
  dateStr: string;
  pickupTimeMinutes: number;
  numberOfPassengers: number;
  isReturn?: boolean;
  preferredResourceId?: number;
  excludeBookingId?: number;
}): Promise<AvailabilityResult> {
  const { productId, dateStr, pickupTimeMinutes, numberOfPassengers, isReturn = false, preferredResourceId, excludeBookingId } = params;
  
  // 1. Get duration rule for this product
  const rule = await getDurationRule(productId);
  if (!rule) {
    return { available: false, slots: [], };
  }
  
  // 2. Calculate the time block
  const pickupUtcMs = nzDateTimeToUtcMs(dateStr, pickupTimeMinutes);
  const timeBlock = calculateTimeBlock(pickupUtcMs, rule, isReturn);
  
  // 3. Calculate total duration in minutes for working hours check
  const totalDurationMinutes = (timeBlock.blockEnd - timeBlock.blockStart) / (60 * 1000);
  
  // 4. Get all active resources
  const activeResources = await getActiveResources();
  
  // 5. Check each resource
  const slots: AvailabilitySlot[] = [];
  
  for (const resource of activeResources) {
    const slot: AvailabilitySlot = {
      resourceId: resource.id,
      resourceName: resource.name,
      driverName: resource.driverName,
      vehicleDescription: resource.vehicleDescription,
      capacity: resource.capacity,
      colour: resource.colour,
      available: true,
    };
    
    // Check capacity
    if (numberOfPassengers > resource.capacity) {
      slot.available = false;
      slot.reason = `Capacity exceeded (max ${resource.capacity} passengers)`;
      slots.push(slot);
      continue;
    }
    
    // Check working hours
    if (!isWithinWorkingHours(resource, dateStr, pickupTimeMinutes, totalDurationMinutes)) {
      slot.available = false;
      slot.reason = "Outside working hours";
      slots.push(slot);
      continue;
    }
    
    // Check for conflicting bookings
    const conflicts = await getConflictingBookings(resource.id, timeBlock.blockStart, timeBlock.blockEnd, excludeBookingId);
    if (conflicts.length > 0) {
      slot.available = false;
      slot.reason = `Booked (${conflicts.length} conflict${conflicts.length > 1 ? "s" : ""})`;
      slots.push(slot);
      continue;
    }
    
    // Check for resource blocks
    const blocks = await getConflictingBlocks(resource.id, timeBlock.blockStart, timeBlock.blockEnd);
    if (blocks.length > 0) {
      slot.available = false;
      slot.reason = `Blocked: ${blocks[0].reason}`;
      slots.push(slot);
      continue;
    }
    
    slots.push(slot);
  }
  
  // 6. Determine assignment
  let assignedResourceId: number | undefined;
  
  // If preferred resource is specified and available, use it
  if (preferredResourceId) {
    const preferred = slots.find(s => s.resourceId === preferredResourceId && s.available);
    if (preferred) {
      assignedResourceId = preferred.resourceId;
    }
  }
  
  // Otherwise, auto-assign first available
  if (!assignedResourceId) {
    const firstAvailable = slots.find(s => s.available);
    if (firstAvailable) {
      assignedResourceId = firstAvailable.resourceId;
    }
  }
  
  return {
    available: !!assignedResourceId,
    slots,
    assignedResourceId,
  };
}

// ── Available Time Slots for a Date ──────────────────────────────

export interface TimeSlotResourceInfo {
  id: number;
  name: string;
  capacity: number;
  vehicleDescription?: string | null;
  vehiclePlate?: string | null;
}

export interface TimeSlotInfo {
  timeMinutes: number;
  timeLabel: string;
  availableResources: number;
  totalResources: number;
  /** Details of each available resource at this time slot */
  availableResourceDetails: TimeSlotResourceInfo[];
}

/**
 * Get available time slots for a product on a specific date.
 * Returns 30-minute intervals within working hours with resource counts.
 */
export async function getAvailableTimeSlots(params: {
  productId: number;
  dateStr: string;
  numberOfPassengers: number;
  isReturn?: boolean;
  intervalMinutes?: number;
}): Promise<TimeSlotInfo[]> {
  const { productId, dateStr, numberOfPassengers, isReturn = false, intervalMinutes = 30 } = params;
  
  // Get duration rule
  const rule = await getDurationRule(productId);
  if (!rule) return [];
  
  // Get active resources to determine working hours range
  const activeResources = await getActiveResources();
  if (activeResources.length === 0) return [];
  
  // Use the earliest start and latest end across all resources
  const earliestStart = Math.min(...activeResources.map(r => r.workStartMinutes));
  const latestEnd = Math.max(...activeResources.map(r => r.workEndMinutes));
  
  // Calculate total block duration to ensure the service fits within working hours
  const pickupUtcSample = nzDateTimeToUtcMs(dateStr, earliestStart);
  const sampleBlock = calculateTimeBlock(pickupUtcSample, rule, isReturn);
  const totalDurationMinutes = (sampleBlock.blockEnd - sampleBlock.blockStart) / (60 * 1000);
  
  const slots: TimeSlotInfo[] = [];
  
  for (let time = earliestStart; time + totalDurationMinutes <= latestEnd; time += intervalMinutes) {
    const hours = Math.floor(time / 60);
    const mins = time % 60;
    const timeLabel = `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
    
    // Check availability at this time
    const result = await checkAvailability({
      productId,
      dateStr,
      pickupTimeMinutes: time,
      numberOfPassengers,
      isReturn,
    });
    
    const availableSlots = result.slots.filter(s => s.available);
    const availableCount = availableSlots.length;
    
    // Build resource detail list for available slots
    const availableResourceDetails: TimeSlotResourceInfo[] = availableSlots.map(s => {
      const resource = activeResources.find(r => r.id === s.resourceId);
      return {
        id: s.resourceId,
        name: resource?.name || `Resource ${s.resourceId}`,
        capacity: resource?.capacity ?? 12,
        vehicleDescription: resource?.vehicleDescription,
        vehiclePlate: resource?.vehiclePlate,
      };
    });
    
    slots.push({
      timeMinutes: time,
      timeLabel,
      availableResources: availableCount,
      totalResources: activeResources.length,
      availableResourceDetails,
    });
  }
  
  return slots;
}

// ── Dispatch Calendar Queries ────────────────────────────────────

export interface DispatchEntry {
  bookingId: number;
  referenceCode: string;
  resourceId: number;
  productId: number;
  productName?: string;
  customerName?: string;
  bookingDate: string;
  pickupTimeMinutes: number | null;
  blockStartTime: number | null;
  blockEndTime: number | null;
  numberOfPassengers: number;
  pickupLocation: string | null;
  dropoffLocation: string | null;
  status: string;
  bookingSource: string;
}

/**
 * Get all bookings for a date range, grouped by resource.
 * Used by the dispatch calendar.
 */
export async function getDispatchEntries(
  startDate: string,
  endDate: string
): Promise<DispatchEntry[]> {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select().from(bookings).where(and(
    sql`${bookings.bookingDate} >= ${startDate}`,
    sql`${bookings.bookingDate} <= ${endDate}`,
    sql`${bookings.status} NOT IN ('cancelled', 'refunded')`,
  )).orderBy(bookings.bookingDate, bookings.pickupTimeMinutes);
  
  return result.map(b => ({
    bookingId: b.id,
    referenceCode: b.referenceCode,
    resourceId: b.resourceId ?? 0,
    productId: b.productId,
    bookingDate: b.bookingDate,
    pickupTimeMinutes: b.pickupTimeMinutes,
    blockStartTime: b.blockStartTime,
    blockEndTime: b.blockEndTime,
    numberOfPassengers: b.numberOfPassengers,
    pickupLocation: b.pickupLocation,
    dropoffLocation: b.dropoffLocation,
    status: b.status,
    bookingSource: b.bookingSource,
  }));
}

/**
 * Get all resource blocks for a date range.
 */
export async function getResourceBlocksForRange(
  startDate: string,
  endDate: string
): Promise<any[]> {
  const db = await getDb();
  if (!db) return [];
  
  const { dayStartUtc } = nzDayBoundsUtcMs(startDate);
  const { dayEndUtc } = nzDayBoundsUtcMs(endDate);
  
  return await db.select().from(resourceBlocks).where(and(
    sql`${resourceBlocks.startTime} < ${dayEndUtc}`,
    sql`${resourceBlocks.endTime} > ${dayStartUtc}`,
  ));
}

// ── Resource Management ──────────────────────────────────────────

export async function createResource(data: {
  name: string;
  driverName: string;
  vehicleDescription?: string;
  vehiclePlate?: string;
  capacity?: number;
  colour?: string;
  workStartMinutes?: number;
  workEndMinutes?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(resources).values(data);
  return result;
}

export async function updateResource(id: number, data: Partial<Resource>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(resources).set(data).where(eq(resources.id, id));
}

export async function deleteResource(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Soft delete: deactivate
  await db.update(resources).set({ isActive: false }).where(eq(resources.id, id));
}

// ── Resource Block Management ────────────────────────────────────

export async function createResourceBlock(data: {
  resourceId: number;
  startTime: number;
  endTime: number;
  reason: string;
  note?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(resourceBlocks).values(data);
}

export async function deleteResourceBlock(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(resourceBlocks).where(eq(resourceBlocks.id, id));
}

export async function getAllResourceBlocks() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(resourceBlocks);
}

// ── Duration Rule Management ─────────────────────────────────────

export async function upsertDurationRule(data: {
  productId: number;
  serviceDurationMinutes: number;
  preBufferMinutes?: number;
  postBufferMinutes?: number;
  isReturnTrip?: boolean;
  returnWaitMinutes?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getDurationRule(data.productId);
  if (existing) {
    await db.update(productDurationRules).set(data).where(eq(productDurationRules.id, existing.id));
  } else {
    await db.insert(productDurationRules).values(data);
  }
}

// ── Booking Resource Assignment ──────────────────────────────────

/**
 * Assign a resource to a booking and compute time blocks.
 * Used when creating or updating a booking.
 */
export async function assignResourceToBooking(
  bookingId: number,
  resourceId: number,
  dateStr: string,
  pickupTimeMinutes: number,
  productId: number,
  isReturn: boolean = false
): Promise<{ success: boolean; error?: string }> {
  const db = await getDb();
  if (!db) return { success: false, error: "Database not available" };
  
  const rule = await getDurationRule(productId);
  if (!rule) return { success: false, error: "No duration rule for this product" };
  
  const pickupUtcMs = nzDateTimeToUtcMs(dateStr, pickupTimeMinutes);
  const timeBlock = calculateTimeBlock(pickupUtcMs, rule, isReturn);
  
  // Final conflict check (race condition guard)
  const conflicts = await getConflictingBookings(resourceId, timeBlock.blockStart, timeBlock.blockEnd, bookingId);
  if (conflicts.length > 0) {
    return { success: false, error: "Resource has a conflicting booking" };
  }
  
  const blocks = await getConflictingBlocks(resourceId, timeBlock.blockStart, timeBlock.blockEnd);
  if (blocks.length > 0) {
    return { success: false, error: "Resource is blocked during this time" };
  }
  
  // Update the booking
  await db.update(bookings).set({
    resourceId,
    pickupTimeMinutes,
    blockStartTime: timeBlock.blockStart,
    blockEndTime: timeBlock.blockEnd,
  }).where(eq(bookings.id, bookingId));
  
  return { success: true };
}

/**
 * Reassign a booking to a different resource.
 */
export async function reassignBooking(
  bookingId: number,
  newResourceId: number
): Promise<{ success: boolean; error?: string }> {
  const db = await getDb();
  if (!db) return { success: false, error: "Database not available" };
  
  // Get the existing booking
  const [booking] = await db.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1);
  if (!booking) return { success: false, error: "Booking not found" };
  
  if (!booking.blockStartTime || !booking.blockEndTime) {
    return { success: false, error: "Booking has no time block assigned" };
  }
  
  // Check for conflicts on the new resource
  const conflicts = await getConflictingBookings(newResourceId, booking.blockStartTime, booking.blockEndTime, bookingId);
  if (conflicts.length > 0) {
    return { success: false, error: "New resource has a conflicting booking" };
  }
  
  const blocks = await getConflictingBlocks(newResourceId, booking.blockStartTime, booking.blockEndTime);
  if (blocks.length > 0) {
    return { success: false, error: "New resource is blocked during this time" };
  }
  
  // Update
  await db.update(bookings).set({ resourceId: newResourceId }).where(eq(bookings.id, bookingId));
  
  return { success: true };
}

/**
 * Unassign a resource from a booking (clear resource and time blocks).
 */
export async function unassignResource(bookingId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(bookings).set({
    resourceId: null,
    blockStartTime: null,
    blockEndTime: null,
  }).where(eq(bookings.id, bookingId));
}
