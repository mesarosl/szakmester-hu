import { Router, type Request, type Response } from "express";
import { recipeStorage } from "../lib/storage.js";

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

export default router;
