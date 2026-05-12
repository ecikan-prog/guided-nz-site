-- Migration: Resource-Based Booking System
-- Creates resources, resource_blocks, product_duration_rules tables
-- Adds resource assignment and time tracking columns to bookings

-- 1. Create resources table (driver + vehicle pairs)
CREATE TABLE IF NOT EXISTS `resources` (
  `id` int AUTO_INCREMENT PRIMARY KEY,
  `name` varchar(255) NOT NULL,
  `driverName` varchar(255) NOT NULL,
  `vehicleDescription` varchar(255),
  `vehiclePlate` varchar(20),
  `capacity` int NOT NULL DEFAULT 12,
  `colour` varchar(7) NOT NULL DEFAULT '#3B82F6',
  `workStartMinutes` int NOT NULL DEFAULT 360,
  `workEndMinutes` int NOT NULL DEFAULT 1200,
  `isActive` tinyint(1) NOT NULL DEFAULT 1,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Create resource_blocks table (maintenance, time-off, manual blocks)
CREATE TABLE IF NOT EXISTS `resource_blocks` (
  `id` int AUTO_INCREMENT PRIMARY KEY,
  `resourceId` int NOT NULL,
  `startTime` bigint NOT NULL,
  `endTime` bigint NOT NULL,
  `reason` varchar(50) NOT NULL,
  `note` text,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_resource_blocks_resource` (`resourceId`),
  INDEX `idx_resource_blocks_time` (`startTime`, `endTime`)
);

-- 3. Create product_duration_rules table
CREATE TABLE IF NOT EXISTS `product_duration_rules` (
  `id` int AUTO_INCREMENT PRIMARY KEY,
  `productId` int NOT NULL,
  `serviceDurationMinutes` int NOT NULL,
  `preBufferMinutes` int NOT NULL DEFAULT 15,
  `postBufferMinutes` int NOT NULL DEFAULT 15,
  `isReturnTrip` tinyint(1) NOT NULL DEFAULT 0,
  `returnWaitMinutes` int NOT NULL DEFAULT 0,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE INDEX `idx_pdr_product` (`productId`)
);

-- 4. Add resource assignment and time tracking columns to bookings
ALTER TABLE `bookings` ADD COLUMN `resourceId` int NULL AFTER `vehicleId`;
ALTER TABLE `bookings` ADD COLUMN `pickupTimeMinutes` int NULL AFTER `bookingDate`;
ALTER TABLE `bookings` ADD COLUMN `blockStartTime` bigint NULL AFTER `pickupTimeMinutes`;
ALTER TABLE `bookings` ADD COLUMN `blockEndTime` bigint NULL AFTER `blockStartTime`;
ALTER TABLE `bookings` ADD COLUMN `bookingSource` varchar(20) NOT NULL DEFAULT 'public' AFTER `blockEndTime`;

-- 5. Add indexes for fast conflict detection
ALTER TABLE `bookings` ADD INDEX `idx_bookings_resource_time` (`resourceId`, `blockStartTime`, `blockEndTime`);
ALTER TABLE `bookings` ADD INDEX `idx_bookings_date` (`bookingDate`);

-- 6. Seed 4 resources (driver + vehicle pairs)
INSERT INTO `resources` (`name`, `driverName`, `vehicleDescription`, `vehiclePlate`, `capacity`, `colour`, `workStartMinutes`, `workEndMinutes`) VALUES
  ('Unit 1 — Toyota HiAce', 'Ravi', 'Toyota HiAce Commuter 12-seater', 'QTN-001', 12, '#3B82F6', 360, 1200),
  ('Unit 2 — Toyota HiAce', 'James', 'Toyota HiAce Commuter 12-seater', 'QTN-002', 12, '#10B981', 360, 1200),
  ('Unit 3 — Mercedes Sprinter', 'Sarah', 'Mercedes Sprinter 12-seater', 'QTN-003', 12, '#F59E0B', 360, 1200),
  ('Unit 4 — Toyota Alphard', 'Mike', 'Toyota Alphard 7-seater', 'QTN-004', 7, '#EF4444', 360, 1200);

-- 7. Seed product duration rules for all existing products
-- Airport transfers (short)
INSERT INTO `product_duration_rules` (`productId`, `serviceDurationMinutes`, `preBufferMinutes`, `postBufferMinutes`) VALUES
  (6, 15, 10, 10),   -- Airport to CBD (0.25h = 15min)
  (7, 30, 10, 15),   -- Airport to Arrowtown (0.5h = 30min)
  (8, 60, 15, 15),   -- Queenstown to Cromwell (1h)
  (9, 90, 15, 15),   -- Queenstown to Wanaka (1.5h)
  (10, 120, 15, 20), -- Queenstown to Te Anau (2h)
  (11, 330, 15, 30), -- Queenstown to Christchurch (5.5h)
  (12, 210, 15, 30), -- Queenstown to Dunedin (3.5h)
  (13, 150, 15, 20), -- Queenstown to Invercargill (2.5h)
  (14, 300, 15, 30); -- Queenstown to Franz Josef (5h)

-- Ski transfers (short, but return trips block resource for longer)
INSERT INTO `product_duration_rules` (`productId`, `serviceDurationMinutes`, `preBufferMinutes`, `postBufferMinutes`, `isReturnTrip`, `returnWaitMinutes`) VALUES
  (30001, 30, 10, 10, 0, 0),  -- Coronet Peak one-way (0.5h)
  (30002, 30, 10, 10, 0, 0),  -- Remarkables one-way (0.5h)
  (30003, 60, 15, 15, 0, 0);  -- Cardrona one-way (1h)

-- Tours (long duration)
INSERT INTO `product_duration_rules` (`productId`, `serviceDurationMinutes`, `preBufferMinutes`, `postBufferMinutes`) VALUES
  (1, 600, 15, 30),     -- Milford Sound (10h)
  (2, 600, 15, 30),     -- Mount Cook (10h)
  (3, 480, 15, 30),     -- Wanaka & Cromwell (8h)
  (4, 360, 15, 20),     -- Glenorchy (6h)
  (5, 240, 15, 20);     -- Queenstown & Arrowtown (4h)

-- Wine tours (6h each)
INSERT INTO `product_duration_rules` (`productId`, `serviceDurationMinutes`, `preBufferMinutes`, `postBufferMinutes`) VALUES
  (120001, 360, 15, 20),  -- Wine Tour Standard (6h)
  (120002, 360, 15, 20);  -- Wine Tour Premium (6h)
