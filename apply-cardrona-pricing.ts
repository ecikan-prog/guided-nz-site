// Run with: npx tsx scripts/apply-cardrona-pricing.ts
import { getDb } from "../server/db";
import { pricingTiers } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";

const updates = [
  { label: "1-4 Passengers — One Way", priceNzdCents: 28600 },
  { label: "5-7 Passengers — One Way", priceNzdCents: 32100 },
  { label: "7-12 Passengers — One Way", priceNzdCents: 39000 },
  { label: "1-4 Passengers — Return",   priceNzdCents: 56200 },
  { label: "5-7 Passengers — Return",   priceNzdCents: 63100 },
  { label: "7-12 Passengers — Return",  priceNzdCents: 73500 },
];

async function main() {
  const db = await getDb();
  if (!db) { console.error("No DB connection"); process.exit(1); }

  for (const u of updates) {
    const result = await db.update(pricingTiers)
      .set({ priceNzdCents: u.priceNzdCents })
      .where(and(eq(pricingTiers.productId, 30003), eq(pricingTiers.label, u.label)));
    console.log(`Updated "${u.label}" → $${(u.priceNzdCents / 100).toFixed(0)} NZD`);
  }

  // Verify
  const tiers = await db.select({
    label: pricingTiers.label,
    cents: pricingTiers.priceNzdCents,
  }).from(pricingTiers).where(eq(pricingTiers.productId, 30003));

  console.log("\nVerification — Cardrona tiers now:");
  for (const t of tiers) {
    console.log(`  ${t.label}: $${(t.cents / 100).toFixed(0)} NZD`);
  }
  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });
