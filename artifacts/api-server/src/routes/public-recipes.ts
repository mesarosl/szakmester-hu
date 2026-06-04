import { Router, type Request, type Response } from "express";
import { recipeStorage } from "../lib/storage.js";

const router = Router();

router.get("/recipes", (_req: Request, res: Response) => {
  const recipes = recipeStorage.getAll();
  res.json(recipes);
});

router.get("/recipes/:slug", (req: Request, res: Response) => {
  const recipes = recipeStorage.getAll();
  const recipe = recipes.find((r) => r.slug === req.params.slug);
  if (!recipe) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(recipe);
});

export default router;
