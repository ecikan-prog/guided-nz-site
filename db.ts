  const db = await getDb();
  if (!db) return [];
  return await db.select().from(products).orderBy(asc(products.sortOrder), asc(products.id));
}

export async function getProductsByType(type: "tour" | "transfer") {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(products).where(eq(products.type, type)).orderBy(asc(products.sortOrder));
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getProductBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createProduct(product: InsertProduct) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(products).values(product);