import { Router, type Request, type Response } from "express";
import { recipeStorage, ratingStorage } from "../lib/storage.js";

const router = Router();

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
