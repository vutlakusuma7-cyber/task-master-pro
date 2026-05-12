import { Router, type IRouter } from "express";
import { db, cartItemsTable, productsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  GetCartResponse,
  AddToCartBody,
  UpdateCartItemParams,
  UpdateCartItemBody,
  UpdateCartItemResponse,
  RemoveFromCartParams,
  ClearCartResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/cart", async (_req, res): Promise<void> => {
  const items = await db.select().from(cartItemsTable).orderBy(cartItemsTable.createdAt);
  res.json(GetCartResponse.parse(items.map((i) => ({
    ...i,
    price: Number(i.price),
    createdAt: i.createdAt instanceof Date ? i.createdAt.toISOString() : i.createdAt,
  }))));
});

router.post("/cart", async (req, res): Promise<void> => {
  const parsed = AddToCartBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, parsed.data.productId)).limit(1);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const existing = await db.select().from(cartItemsTable).where(eq(cartItemsTable.productId, parsed.data.productId)).limit(1);
  if (existing[0]) {
    const [updated] = await db
      .update(cartItemsTable)
      .set({ quantity: existing[0].quantity + parsed.data.quantity })
      .where(eq(cartItemsTable.id, existing[0].id))
      .returning();
    res.status(201).json({ ...updated, price: Number(updated.price), createdAt: updated.createdAt instanceof Date ? updated.createdAt.toISOString() : updated.createdAt });
    return;
  }

  const [item] = await db.insert(cartItemsTable).values({
    productId: parsed.data.productId,
    productName: product.name,
    productImageUrl: product.imageUrl,
    price: product.price,
    quantity: parsed.data.quantity,
  }).returning();

  res.status(201).json({ ...item, price: Number(item.price), createdAt: item.createdAt instanceof Date ? item.createdAt.toISOString() : item.createdAt });
});

router.delete("/cart", async (_req, res): Promise<void> => {
  await db.delete(cartItemsTable);
  res.json(ClearCartResponse.parse({ success: true }));
});

router.patch("/cart/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateCartItemParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateCartItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [item] = await db
    .update(cartItemsTable)
    .set({ quantity: parsed.data.quantity })
    .where(eq(cartItemsTable.id, params.data.id))
    .returning();

  if (!item) {
    res.status(404).json({ error: "Cart item not found" });
    return;
  }

  res.json(UpdateCartItemResponse.parse({ ...item, price: Number(item.price), createdAt: item.createdAt instanceof Date ? item.createdAt.toISOString() : item.createdAt }));
});

router.delete("/cart/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = RemoveFromCartParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(cartItemsTable).where(eq(cartItemsTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
