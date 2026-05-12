-- Pricing updates applied 2026-04-05
-- Delete old pricing tiers for the three affected products and re-insert with updated prices
DELETE FROM pricing_tiers WHERE productId IN (9, 11, 14);

-- Product 9: Queenstown to Wanaka (-12%)
INSERT INTO pricing_tiers (productId, label, minPassengers, maxPassengers, priceNzdCents, sortOrder) VALUES
(9, 'Standard (1-4 pax)', 1, 4, 24600, 1),
(9, 'Mid-size (4-7 pax)', 4, 7, 31700, 2),
(9, 'Large (7-12 pax)', 7, 12, 42200, 3);

-- Product 11: Queenstown to Christchurch (+12%)
INSERT INTO pricing_tiers (productId, label, minPassengers, maxPassengers, priceNzdCents, sortOrder) VALUES
(11, 'Standard (1-4 pax)', 1, 4, 95200, 1),
(11, 'Mid-size (4-7 pax)', 4, 7, 117600, 2),
(11, 'Large (7-12 pax)', 7, 12, 145600, 3);

-- Product 14: Queenstown to Franz Josef (+25%)
INSERT INTO pricing_tiers (productId, label, minPassengers, maxPassengers, priceNzdCents, sortOrder) VALUES
(14, 'Standard (1-4 pax)', 1, 4, 93800, 1),
(14, 'Mid-size (4-7 pax)', 4, 7, 118800, 2),
(14, 'Large (7-12 pax)', 7, 12, 150000, 3);
