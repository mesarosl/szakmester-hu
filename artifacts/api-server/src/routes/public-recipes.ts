import { Router, type Request, type Response } from "express";
import { recipeStorage, ratingStorage } from "../lib/storage.js";
import { db } from "@workspace/db";
import { fagyi_recipes } from "@workspace/db/schema";
import { ilike } from "drizzle-orm";

const router = Router();

router.get("/recipes/suggest", async (req: Request, res: Response) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  if (q.length < 2) {
    res.json([]);
    return;
  }
  const rows = await db
    .select({ title: fagyi_recipes.title, slug: fagyi_recipes.slug })
    .from(fagyi_recipes)
    .where(ilike(fagyi_recipes.title, `%${q}%`))
    .limit(6);
  res.json(rows);
});

router.get("/recipes", async (req: Request, res: Response) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const category = typeof req.query.category === "string" ? req.query.category.trim() : "";
  res.json(await recipeStorage.search({ search, category }));
});

router.get("/recipes/:slug", async (req: Request, res: Response) => {
  const recipe = await recipeStorage.getBySlug(String(req.params.slug));
  if (!recipe) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(recipe);
});

router.post("/recipes/:slug/ratings", async (req: Request, res: Response) => {
  const recipe = await recipeStorage.getBySlug(String(req.params.slug));
  if (!recipe) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const stars = Number(req.body?.stars);
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    res.status(400).json({ error: "stars must be an integer between 1 and 5" });
    return;
  }

  await ratingStorage.addRating(recipe.id, stars);
  const summary = await ratingStorage.getSummary(recipe.id);
  res.json(summary);
});

export default router;
