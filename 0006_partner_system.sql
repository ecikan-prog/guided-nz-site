-- Partner System Migration
-- Creates partners, partner_commissions, and partner_bookings tables

CREATE TABLE IF NOT EXISTS `partners` (
  `id` int AUTO_INCREMENT NOT NULL,
  `businessName` varchar(255) NOT NULL,
  `contactPerson` varchar(255) NOT NULL,
  `email` varchar(320) NOT NULL,
  `phone` varchar(30),
  `passwordHash` varchar(255) NOT NULL,
  `partnerType` varchar(50) NOT NULL DEFAULT 'agent',
  `partnerStatus` enum('pending','approved','rejected','suspended') NOT NULL DEFAULT 'pending',
  `defaultCommissionPercent` float NOT NULL DEFAULT 10,
  `canPayLater` boolean NOT NULL DEFAULT false,
  `notes` text,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `partners_id` PRIMARY KEY(`id`),
  CONSTRAINT `partners_email_unique` UNIQUE(`email`)
);

CREATE TABLE IF NOT EXISTS `partner_commissions` (
  `id` int AUTO_INCREMENT NOT NULL,
  `partnerId` int NOT NULL,
  `productId` int NOT NULL,
  `commissionPercent` float NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `partner_commissions_id` PRIMARY KEY(`id`)
);

CREATE TABLE IF NOT EXISTS `partner_bookings` (
  `id` int AUTO_INCREMENT NOT NULL,
  `referenceCode` varchar(50) NOT NULL,
  `partnerId` int NOT NULL,
  `productId` int NOT NULL,
  `pricingTierId` int,
  `serviceDate` varchar(10) NOT NULL,
  `pickupTimeMinutes` int,
  `pickupLocation` varchar(500),
  `dropoffLocation` varchar(500),
  `numberOfPassengers` int NOT NULL,
  `customerName` varchar(255) NOT NULL,
  `customerEmail` varchar(320),
  `customerPhone` varchar(30),
  `specialRequests` text,
  `retailPriceNzdCents` int NOT NULL,
  `commissionPercent` float NOT NULL,
  `netPriceNzdCents` int NOT NULL,
  `commissionAmountNzdCents` int NOT NULL,
  `paymentMethod` enum('online','invoice') NOT NULL DEFAULT 'online',
  `paymentStatus` varchar(50) NOT NULL DEFAULT 'unpaid',
  `stripePaymentIntentId` varchar(100),
  `partnerBookingStatus` enum('pending','confirmed','cancelled','completed') NOT NULL DEFAULT 'pending',
  `adminNotes` text,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `partner_bookings_id` PRIMARY KEY(`id`),
  CONSTRAINT `partner_bookings_referenceCode_unique` UNIQUE(`referenceCode`)
);

-- Indexes for common queries
CREATE INDEX `idx_partners_status` ON `partners` (`partnerStatus`);
CREATE INDEX `idx_partners_email` ON `partners` (`email`);
CREATE INDEX `idx_partner_commissions_partner` ON `partner_commissions` (`partnerId`);
CREATE INDEX `idx_partner_commissions_product` ON `partner_commissions` (`productId`);
CREATE INDEX `idx_partner_bookings_partner` ON `partner_bookings` (`partnerId`);
CREATE INDEX `idx_partner_bookings_product` ON `partner_bookings` (`productId`);
CREATE INDEX `idx_partner_bookings_date` ON `partner_bookings` (`serviceDate`);
CREATE INDEX `idx_partner_bookings_status` ON `partner_bookings` (`partnerBookingStatus`);
