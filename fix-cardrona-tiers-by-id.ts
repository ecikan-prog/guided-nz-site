// Run with: npx tsx scripts/fix-cardrona-tiers-by-id.ts
// Fixes Cardrona tiers that had their labels corrupted by the pax-range-based override.
// Tier IDs confirmed from DB: 30013=1-4, 30014=1-4, 30015=5-7, 30016=5-7, 30017=7-12, 30018=7-12
// Original pattern: odd IDs = One Way, even IDs = Return (30013=OW, 30014=Ret, 30015=OW, 30016=Ret, 30017=OW, 30018=Ret)
import { getDb } from "../server/db";
import { pricingTiers } from "../drizzle/schema";
import { eq } from "drizzle-orm";

const fixes = [
  // One Way tiers (odd IDs in the sequence)
  { id: 30013, label: "1-4 Passengers — One Way", priceNzdCents: 28600 },
  { id: 30015, label: "5-7 Passengers — One Way", priceNzdCents: 32100 },
  { id: 30017, label: "7-12 Passengers — One Way", priceNzdCents: 39000 },
  // Return tiers (even IDs in the sequence)
  { id: 30014, label: "1-4 Passengers — Return", priceNzdCents: 56200 },
  { id: 30016, label: "5-7 Passengers — Return", priceNzdCents: 63100 },
  { id: 30018, label: "7-12 Passengers — Return", priceNzdCents: 73500 },
];

async function main() {
  const db = await getDb();
  if (!db) { console.error("No DB connection"); process.exit(1); }

  for (const f of fixes) {
    await db.update(pricingTiers)
      .set({ label: f.label, priceNzdCents: f.priceNzdCents })
      .where(eq(pricingTiers.id, f.id));
    console.log(`Fixed tier ${f.id}: "${f.label}" → $${(f.priceNzdCents / 100).toFixed(0)} NZD`);
  }

  // Verify
  const tiers = await db.select({
    id: pricingTiers.id,
    label: pricingTiers.label,
    cents: pricingTiers.priceNzdCents,
  }).from(pricingTiers).where(eq(pricingTiers.productId, 30003));

  console.log("\nVerification — Cardrona tiers now:");
  for (const t of tiers) {
    console.log(`  [${t.id}] ${t.label}: $${(t.cents / 100).toFixed(0)} NZD`);
  }
  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });
