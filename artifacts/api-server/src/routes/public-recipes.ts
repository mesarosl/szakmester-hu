import { Router, type Request, type Response } from "express";
import { recipeStorage } from "../lib/storage.js";

const router = Router();

router.get("/recipes", async (_req: Request, res: Response) => {
  res.json(await recipeStorage.getAll());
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
