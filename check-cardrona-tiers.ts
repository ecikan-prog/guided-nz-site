// Run with: npx tsx scripts/check-cardrona-tiers.ts
import { getDb } from "../server/db";
import { pricingTiers, products } from "../drizzle/schema";
import { eq, like } from "drizzle-orm";

async function main() {
  const db = await getDb();
  if (!db) { console.error("No DB"); process.exit(1); }

  const cardronaProducts = await db.select().from(products).where(like(products.name, "%Cardrona%"));
  console.log("Cardrona products:", JSON.stringify(cardronaProducts.map(p => ({ id: p.id, name: p.name }))));

  for (const p of cardronaProducts) {
    const tiers = await db.select().from(pricingTiers).where(eq(pricingTiers.productId, p.id));
    console.log(`Tiers for product ${p.id}:`, JSON.stringify(tiers.map(t => ({
      id: t.id,
      label: t.label,
      min: t.minPassengers,
      max: t.maxPassengers,
      cents: t.priceNzdCents,
      isReturn: t.isReturnTrip,
    })), null, 2));
  }
  process.exit(0);
}
main().catch(e => { console.error(e); process.exit(1); });
