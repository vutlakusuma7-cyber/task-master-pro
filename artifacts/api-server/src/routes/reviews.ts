import { Router, type IRouter } from "express";
import { db, reviewsTable, productsTable } from "@workspace/db";
import { eq, avg, sql } from "drizzle-orm";
import {
  ListProductReviewsParams,
  ListProductReviewsResponse,
  CreateReviewParams,
  CreateReviewBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/products/:id/reviews", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = ListProductReviewsParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const reviews = await db
    .select()
    .from(reviewsTable)
    .where(eq(reviewsTable.productId, params.data.id))
    .orderBy(reviewsTable.createdAt);

  res.json(ListProductReviewsResponse.parse(reviews.map((r) => ({
    ...r,
    createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt,
  }))));
});

router.post("/products/:id/reviews", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = CreateReviewParams.safeParse({ id: parseInt(rawId, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateReviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [review] = await db.insert(reviewsTable).values({
    ...parsed.data,
    productId: params.data.id,
  }).returning();

  const [agg] = await db
    .select({
      avg: avg(reviewsTable.rating),
      count: sql<number>`count(*)::int`,
    })
    .from(reviewsTable)
    .where(eq(reviewsTable.productId, params.data.id));

  await db
    .update(productsTable)
    .set({
      rating: String(parseFloat(agg.avg ?? "0").toFixed(2)),
      reviewCount: agg.count,
    })
    .where(eq(productsTable.id, params.data.id));

  res.status(201).json({ ...review, createdAt: review.createdAt instanceof Date ? review.createdAt.toISOString() : review.createdAt });
});

export default router;
